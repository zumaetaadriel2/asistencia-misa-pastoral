-- El staff se reconoce por su ID de Pastoral Digital (auth.identities.provider_id = staff.pastoral_id).
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

-- Como en producción: sin entrar con correo
update public.ajustes set permitir_login_correo = false where id = 1;
update public.staff set pastoral_id = 'pd_admin' where email = 'admin@ejemplo.com';

-- La cuenta de verdad del admin y la de otra persona
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000a001', 'admin@ejemplo.com'),
  ('00000000-0000-0000-0000-00000000a002', 'otra.persona@ejemplo.com');
insert into auth.identities (provider_id, user_id, identity_data, provider) values
  ('pd_admin', '00000000-0000-0000-0000-00000000a001', '{"sub": "pd_admin"}', 'custom:pastoral-digital-id'),
  ('pd_otra', '00000000-0000-0000-0000-00000000a002', '{"sub": "pd_otra"}', 'custom:pastoral-digital-id');

set local role authenticated;

select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000a001", "email": "admin@ejemplo.com", "role": "authenticated"}', true);
select is(public.es_admin(), true, 'el admin entra con su cuenta de Pastoral Digital');

select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000a001", "email": "correo.nuevo@ejemplo.com", "role": "authenticated"}', true);
select is(public.es_admin(), true, 'y sigue entrando aunque cambie su correo en Pastoral Digital');

select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000a002", "email": "admin@ejemplo.com", "role": "authenticated"}', true);
select is(public.staff_actual_id(), null, 'otra cuenta de Pastoral Digital no tiene acceso aunque la sesión diga el correo del admin');

-- Otra identidad de Pastoral Digital con el correo del admin quedó vinculada a su cuenta
reset role;
insert into auth.identities (provider_id, user_id, identity_data, provider)
values ('pd_impostor', '00000000-0000-0000-0000-00000000a001', '{"sub": "pd_impostor"}', 'custom:pastoral-digital-id');
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000a001", "email": "admin@ejemplo.com", "role": "authenticated"}', true);
select is(public.es_admin(), false, 'con otra identidad vinculada a su cuenta, no entra hasta que se revise');
reset role;
delete from auth.identities where provider_id = 'pd_impostor';
set local role authenticated;

select set_config('request.jwt.claims', '{"email": "guia.uno@ejemplo.com", "role": "authenticated"}', true);
select is(public.staff_actual_id(), null, 'sin login por correo, el correo solo no basta');

reset role;
update public.staff set activo = false where email = 'admin@ejemplo.com';
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000a001", "email": "admin@ejemplo.com", "role": "authenticated"}', true);
select is(public.staff_actual_id(), null, 'si el admin lo desactiva, pierde el acceso al instante');

-- En local (seed) se puede entrar con correo
reset role;
update public.ajustes set permitir_login_correo = true where id = 1;
set local role authenticated;
select set_config('request.jwt.claims', '{"email": "guia.uno@ejemplo.com", "role": "authenticated"}', true);
select ok(public.staff_actual_id() is not null, 'con el login por correo del seed, el correo sí sirve');
select set_config('request.jwt.claims', '{"email": "nadie@ejemplo.com", "role": "authenticated"}', true);
select is(public.staff_actual_id(), null, 'pero solo para el staff dado de alta');
reset role;

select * from finish();
rollback;
