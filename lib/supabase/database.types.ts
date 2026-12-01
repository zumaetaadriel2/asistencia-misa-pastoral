
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "ajustes": {
                  Row: {
                    "id": number,"permitir_login_correo": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: number,"permitir_login_correo"?: boolean
                  }
                  Update: {
                    "id"?: number,"permitir_login_correo"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"alumnos": {
                  Row: {
                    "activo": boolean,"codigo": string,"comunidad_id": number,"creado_en": string,"id": number,"nombre_completo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"codigo"?: string,"comunidad_id": number,"creado_en"?: string,"id"?: never,"nombre_completo": string
                  }
                  Update: {
                    "activo"?: boolean,"codigo"?: string,"comunidad_id"?: number,"creado_en"?: string,"id"?: never,"nombre_completo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "alumnos_comunidad_id_fkey"
      columns: ["comunidad_id"]
isOneToOne: false
      referencedRelation: "comunidades"
      referencedColumns: ["id"]
    }
                  ]
                },"asistencias": {
                  Row: {
                    "actividad": Database["public"]['Enums']["actividad"],"actualizado_en": string,"alumno_id": number,"ciclo_id": number,"creado_en": string,"envio_actual_id": number | null,"estado": Database["public"]['Enums']["estado_asistencia"],"id": number,"motivo": string | null,"revisado_en": string | null,"revisado_por": number | null,"semana_numero": number
                  }
                  ComputedFields: never
                  Insert: {
                    "actividad"?: Database["public"]['Enums']["actividad"],"actualizado_en"?: string,"alumno_id": number,"ciclo_id": number,"creado_en"?: string,"envio_actual_id"?: number | null,"estado": Database["public"]['Enums']["estado_asistencia"],"id"?: never,"motivo"?: string | null,"revisado_en"?: string | null,"revisado_por"?: number | null,"semana_numero": number
                  }
                  Update: {
                    "actividad"?: Database["public"]['Enums']["actividad"],"actualizado_en"?: string,"alumno_id"?: number,"ciclo_id"?: number,"creado_en"?: string,"envio_actual_id"?: number | null,"estado"?: Database["public"]['Enums']["estado_asistencia"],"id"?: never,"motivo"?: string | null,"revisado_en"?: string | null,"revisado_por"?: number | null,"semana_numero"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "asistencias_alumno_id_fkey"
      columns: ["alumno_id"]
isOneToOne: false
      referencedRelation: "alumnos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "asistencias_ciclo_id_fkey"
      columns: ["ciclo_id"]
isOneToOne: false
      referencedRelation: "ciclos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "asistencias_envio_actual_fk"
      columns: ["envio_actual_id"]
isOneToOne: false
      referencedRelation: "envios_foto"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "asistencias_revisado_por_fkey"
      columns: ["revisado_por"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id"]
    }
                  ]
                },"asistencias_catequesis": {
                  Row: {
                    "actualizado_en": string,"alumno_id": number,"creado_en": string,"estado": Database["public"]['Enums']["estado_catequesis"],"marcado_por": number | null,"motivo": string | null,"sesion_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"alumno_id": number,"creado_en"?: string,"estado": Database["public"]['Enums']["estado_catequesis"],"marcado_por"?: number | null,"motivo"?: string | null,"sesion_id": number
                  }
                  Update: {
                    "actualizado_en"?: string,"alumno_id"?: number,"creado_en"?: string,"estado"?: Database["public"]['Enums']["estado_catequesis"],"marcado_por"?: number | null,"motivo"?: string | null,"sesion_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "asistencias_catequesis_alumno_id_fkey"
      columns: ["alumno_id"]
isOneToOne: false
      referencedRelation: "alumnos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "asistencias_catequesis_marcado_por_fkey"
      columns: ["marcado_por"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "asistencias_catequesis_sesion_id_fkey"
      columns: ["sesion_id"]
isOneToOne: false
      referencedRelation: "sesiones_catequesis"
      referencedColumns: ["id"]
    }
                  ]
                },"ciclos": {
                  Row: {
                    "abierto_manual": boolean | null,"activo": boolean,"anio": number,"creado_en": string,"fecha_fin": string,"fecha_inicio": string,"id": number,"nombre": string
                  }
                  ComputedFields: never
                  Insert: {
                    "abierto_manual"?: boolean | null,"activo"?: boolean,"anio": number,"creado_en"?: string,"fecha_fin": string,"fecha_inicio": string,"id"?: never,"nombre": string
                  }
                  Update: {
                    "abierto_manual"?: boolean | null,"activo"?: boolean,"anio"?: number,"creado_en"?: string,"fecha_fin"?: string,"fecha_inicio"?: string,"id"?: never,"nombre"?: string
                  }
                  Relationships: [
                    
                  ]
                },"comunidades": {
                  Row: {
                    "activa": boolean,"ciclo_id": number,"creado_en": string,"id": number,"nombre": string,"programa": Database["public"]['Enums']["programa"]
                  }
                  ComputedFields: never
                  Insert: {
                    "activa"?: boolean,"ciclo_id": number,"creado_en"?: string,"id"?: never,"nombre": string,"programa": Database["public"]['Enums']["programa"]
                  }
                  Update: {
                    "activa"?: boolean,"ciclo_id"?: number,"creado_en"?: string,"id"?: never,"nombre"?: string,"programa"?: Database["public"]['Enums']["programa"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "comunidades_ciclo_id_fkey"
      columns: ["ciclo_id"]
isOneToOne: false
      referencedRelation: "ciclos"
      referencedColumns: ["id"]
    }
                  ]
                },"envios_foto": {
                  Row: {
                    "actividad": Database["public"]['Enums']["actividad"],"alumno_id": number,"ciclo_id": number,"confirmado": boolean,"distancia_similar": number | null,"enviado_en": string,"fecha_exif": string | null,"foto_key": string,"huella": number | null,"id": number,"semana_numero": number,"similar_a_envio_id": number | null,"tamano_bytes": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actividad"?: Database["public"]['Enums']["actividad"],"alumno_id": number,"ciclo_id": number,"confirmado"?: boolean,"distancia_similar"?: number | null,"enviado_en"?: string,"fecha_exif"?: string | null,"foto_key": string,"huella"?: number | null,"id"?: never,"semana_numero": number,"similar_a_envio_id"?: number | null,"tamano_bytes"?: number | null
                  }
                  Update: {
                    "actividad"?: Database["public"]['Enums']["actividad"],"alumno_id"?: number,"ciclo_id"?: number,"confirmado"?: boolean,"distancia_similar"?: number | null,"enviado_en"?: string,"fecha_exif"?: string | null,"foto_key"?: string,"huella"?: number | null,"id"?: never,"semana_numero"?: number,"similar_a_envio_id"?: number | null,"tamano_bytes"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "envios_foto_alumno_id_fkey"
      columns: ["alumno_id"]
isOneToOne: false
      referencedRelation: "alumnos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "envios_foto_ciclo_id_fkey"
      columns: ["ciclo_id"]
isOneToOne: false
      referencedRelation: "ciclos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "envios_foto_similar_a_envio_id_fkey"
      columns: ["similar_a_envio_id"]
isOneToOne: false
      referencedRelation: "envios_foto"
      referencedColumns: ["id"]
    }
                  ]
                },"horarios_misa": {
                  Row: {
                    "dia": number,"hora": string,"id": number,"iglesia_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "dia": number,"hora": string,"id"?: never,"iglesia_id": number
                  }
                  Update: {
                    "dia"?: number,"hora"?: string,"id"?: never,"iglesia_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "horarios_misa_iglesia_id_fkey"
      columns: ["iglesia_id"]
isOneToOne: false
      referencedRelation: "iglesias"
      referencedColumns: ["id"]
    }
                  ]
                },"iglesias": {
                  Row: {
                    "activa": boolean,"actualizado_en": string,"creado_en": string,"direccion": string,"distrito": string,"id": number,"latitud": number,"longitud": number,"nombre": string,"notas": string | null,"telefono": string | null,"verificado_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "activa"?: boolean,"actualizado_en"?: string,"creado_en"?: string,"direccion"?: string,"distrito": string,"id"?: never,"latitud": number,"longitud": number,"nombre": string,"notas"?: string | null,"telefono"?: string | null,"verificado_en"?: string | null
                  }
                  Update: {
                    "activa"?: boolean,"actualizado_en"?: string,"creado_en"?: string,"direccion"?: string,"distrito"?: string,"id"?: never,"latitud"?: number,"longitud"?: number,"nombre"?: string,"notas"?: string | null,"telefono"?: string | null,"verificado_en"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"intentos_codigo": {
                  Row: {
                    "creado_en": string,"id": number,"ip": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"id"?: never,"ip": string
                  }
                  Update: {
                    "creado_en"?: string,"id"?: never,"ip"?: string
                  }
                  Relationships: [
                    
                  ]
                },"latido": {
                  Row: {
                    "id": number,"ultima_vez": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: number,"ultima_vez"?: string
                  }
                  Update: {
                    "id"?: number,"ultima_vez"?: string
                  }
                  Relationships: [
                    
                  ]
                },"rechazos_avisados": {
                  Row: {
                    "avisado_en": string,"envio_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "avisado_en"?: string,"envio_id": number
                  }
                  Update: {
                    "avisado_en"?: string,"envio_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "rechazos_avisados_envio_id_fkey"
      columns: ["envio_id"]
isOneToOne: true
      referencedRelation: "envios_foto"
      referencedColumns: ["id"]
    }
                  ]
                },"registro_acciones": {
                  Row: {
                    "accion": string,"creado_en": string,"detalle": NonNullable<Json>,"id": number,"objeto": string | null,"staff_id": number | null,"staff_nombre": string | null,"tabla": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accion": string,"creado_en"?: string,"detalle"?: NonNullable<Json>,"id"?: never,"objeto"?: string | null,"staff_id"?: number | null,"staff_nombre"?: string | null,"tabla": string
                  }
                  Update: {
                    "accion"?: string,"creado_en"?: string,"detalle"?: NonNullable<Json>,"id"?: never,"objeto"?: string | null,"staff_id"?: number | null,"staff_nombre"?: string | null,"tabla"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "registro_acciones_staff_id_fkey"
      columns: ["staff_id"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id"]
    }
                  ]
                },"sesiones_catequesis": {
                  Row: {
                    "comunidad_id": number,"creada_por": number | null,"creado_en": string,"fecha": string,"id": number,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "comunidad_id": number,"creada_por"?: number | null,"creado_en"?: string,"fecha": string,"id"?: never,"titulo"?: string
                  }
                  Update: {
                    "comunidad_id"?: number,"creada_por"?: number | null,"creado_en"?: string,"fecha"?: string,"id"?: never,"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "sesiones_catequesis_comunidad_id_fkey"
      columns: ["comunidad_id"]
isOneToOne: false
      referencedRelation: "comunidades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "sesiones_catequesis_creada_por_fkey"
      columns: ["creada_por"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id"]
    }
                  ]
                },"staff": {
                  Row: {
                    "activo": boolean,"creado_en": string,"email": string,"id": number,"nombre": string,"pastoral_id": string | null,"rol": Database["public"]['Enums']["rol_staff"]
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"creado_en"?: string,"email": string,"id"?: never,"nombre": string,"pastoral_id"?: string | null,"rol"?: Database["public"]['Enums']["rol_staff"]
                  }
                  Update: {
                    "activo"?: boolean,"creado_en"?: string,"email"?: string,"id"?: never,"nombre"?: string,"pastoral_id"?: string | null,"rol"?: Database["public"]['Enums']["rol_staff"]
                  }
                  Relationships: [
                    
                  ]
                },"staff_comunidades": {
                  Row: {
                    "comunidad_id": number,"funcion": Database["public"]['Enums']["funcion_comunidad"],"staff_id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "comunidad_id": number,"funcion"?: Database["public"]['Enums']["funcion_comunidad"],"staff_id": number
                  }
                  Update: {
                    "comunidad_id"?: number,"funcion"?: Database["public"]['Enums']["funcion_comunidad"],"staff_id"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "staff_comunidades_comunidad_id_fkey"
      columns: ["comunidad_id"]
isOneToOne: false
      referencedRelation: "comunidades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_comunidades_staff_id_fkey"
      columns: ["staff_id"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id"]
    }
                  ]
                },"suscripciones_push": {
                  Row: {
                    "alumno_id": number | null,"auth": string,"creado_en": string,"endpoint": string,"id": number,"p256dh": string,"staff_id": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "alumno_id"?: number | null,"auth": string,"creado_en"?: string,"endpoint": string,"id"?: never,"p256dh": string,"staff_id"?: number | null
                  }
                  Update: {
                    "alumno_id"?: number | null,"auth"?: string,"creado_en"?: string,"endpoint"?: string,"id"?: never,"p256dh"?: string,"staff_id"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "suscripciones_push_alumno_id_fkey"
      columns: ["alumno_id"]
isOneToOne: false
      referencedRelation: "alumnos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "suscripciones_push_staff_id_fkey"
      columns: ["staff_id"]
isOneToOne: false
      referencedRelation: "staff"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "_avisar_rechazos":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"_buscar_alumno":
{ Args: { "p_codigo": string }; Returns: {
              "alumno_id": number,"ciclo_id": number,"comunidad": string,"comunidad_id": number,"nombre_completo": string,"programa": Database["public"]['Enums']["programa"]
            }[]
                           },
"_cerrar_semana":
{ Args: { "p_ciclo_id": number,"p_semana": number }; Returns: number
                           },
"_cerrar_semana_vencida":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"_fin_de_reenvio":
{ Args: { "p_fecha_inicio": string,"p_semana": number }; Returns: string
                           },
"_guardar_iglesia":
{ Args: { "p_datos": Json,"p_id": number }; Returns: Record<string, unknown>
                           },
"_guardar_suscripcion":
{ Args: { "p_alumno_id": number,"p_staff_id": number,"p_suscripcion": Json }; Returns: undefined
                           },
"_ip_cliente":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"_limite_intentos_superado":
{ Args: { "p_ip": string }; Returns: boolean
                           },
"_nombre_corto":
{ Args: { "p_nombre": string }; Returns: string
                           },
"_pedir_avisos":
{ Args: { "p_tipo": string }; Returns: undefined
                           },
"_rechazos_por_avisar":
{ Args: Record<PropertyKey, never>; Returns: {
              "alumno_id": number,"envio_id": number
            }[]
                           },
"_registrar_intento_fallido":
{ Args: { "p_ip": string }; Returns: undefined
                           },
"_resumen":
{ Args: { "p_comunidades": (number)[],"p_faltas_seguidas": number }; Returns: Json
                           },
"_titulo_sesion":
{ Args: { "p_titulo": string }; Returns: string
                           },
"_validar_fecha_sesion":
{ Args: { "p_comunidad_id": number,"p_fecha": string }; Returns: undefined
                           },
"activar_ciclo":
{ Args: { "p_ciclo_id": number }; Returns: undefined
                           },
"alerta_intentos":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"avisos_para_enviar":
{ Args: { "p_tipo": string }; Returns: {
              "auth": string,"cuerpo": string,"endpoint": string,"p256dh": string,"suscripcion_id": number,"titulo": string,"url": string
            }[]
                           },
"borrar_sesion_catequesis":
{ Args: { "p_sesion_id": number }; Returns: undefined
                           },
"cerrar_semana":
{ Args: { "p_semana": number }; Returns: number
                           },
"cola_revision":
{ Args: Record<PropertyKey, never>; Returns: {
              "alumno": string,"alumno_id": number,"anterior_envio_id": number,"anterior_semana": number,"asistencia_id": number,"comunidad": string,"comunidad_id": number,"distancia_similar": number,"domingo": string,"enviado_en": string,"envio_id": number,"fecha_exif": string,"programa": Database["public"]['Enums']["programa"],"semana": number,"similar_alumno": string,"similar_envio_id": number,"similar_semana": number
            }[]
                           },
"confirmar_envio":
{ Args: { "p_codigo": string,"p_envio_id": number,"p_tamano_bytes": number }; Returns: Json
                           },
"copiar_comunidades":
{ Args: { "p_desde_ciclo_id": number,"p_hacia_ciclo_id": number }; Returns: number
                           },
"crear_evento_catequesis":
{ Args: { "p_comunidades": (number)[],"p_fecha": string,"p_titulo": string }; Returns: number
                           },
"crear_sesion_catequesis":
{ Args: { "p_comunidad_id": number,"p_fecha"?: string,"p_titulo"?: string }; Returns: number
                           },
"dar_de_alta_staff":
{ Args: { "p_admin_id"?: number,"p_email": string,"p_nombre": string,"p_pastoral_id": string,"p_rol": Database["public"]['Enums']["rol_staff"] }; Returns: Json
                           },
"domingo_de_referencia":
{ Args: { "p_fecha": string }; Returns: string
                           },
"editar_sesion_catequesis":
{ Args: { "p_fecha": string,"p_sesion_id": number,"p_titulo": string }; Returns: undefined
                           },
"es_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"es_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"es_staff_de":
{ Args: { "p_comunidad_id": number }; Returns: boolean
                           },
"es_staff_de_alumno":
{ Args: { "p_alumno_id": number }; Returns: boolean
                           },
"estado_formulario":
{ Args: Record<PropertyKey, never>; Returns: {
              "abierto": boolean,"ciclo_id": number,"ciclo_nombre": string,"cierre_envio": string,"cierre_reenvio": string,"en_curso": boolean,"manual": boolean,"proxima_apertura": string,"reenvio_abierto": boolean,"semana": number
            }[]
                           },
"generar_codigo_alumno":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"guardar_iglesia":
{ Args: { "p_datos": Json,"p_id": number }; Returns: number
                           },
"hook_antes_de_crear_usuario":
{ Args: { "event": Json }; Returns: Json
                           },
"identificar_alumno":
{ Args: { "p_codigo": string }; Returns: Json
                           },
"iglesias_con_misas":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"importar_alumnos":
{ Args: { "p_comunidad_id": number,"p_nombres": (string)[] }; Returns: Json
                           },
"importar_iglesias":
{ Args: { "p_filas": Json }; Returns: Json
                           },
"justificar_falta":
{ Args: { "p_alumno_id": number,"p_motivo": string,"p_semana": number }; Returns: number
                           },
"latido":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"lista_de_sesion":
{ Args: { "p_sesion_id": number }; Returns: {
              "alumno_id": number,"estado": Database["public"]['Enums']["estado_catequesis"],"motivo": string,"nombre_completo": string
            }[]
                           },
"marcar_asistencia_sin_foto":
{ Args: { "p_alumno_id": number,"p_nota"?: string,"p_semana": number }; Returns: number
                           },
"marcar_catequesis":
{ Args: { "p_alumno_id": number,"p_estado": Database["public"]['Enums']["estado_catequesis"],"p_motivo"?: string,"p_sesion_id": number }; Returns: undefined
                           },
"marcar_todos_presentes":
{ Args: { "p_sesion_id": number }; Returns: number
                           },
"mi_perfil_staff":
{ Args: Record<PropertyKey, never>; Returns: {
              "ciclo_nombre": string,"es_catequista": boolean,"es_guia": boolean,"id": number,"nombre": string,"rol": Database["public"]['Enums']["rol_staff"],"semana_reciente": number
            }[]
                           },
"momento_actual":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"preparar_envio":
{ Args: { "p_codigo": string,"p_fecha_exif"?: string,"p_huella"?: number,"p_ip": string }; Returns: Json
                           },
"primer_domingo":
{ Args: { "p_fecha": string }; Returns: string
                           },
"puede_pasar_lista":
{ Args: { "p_comunidad_id": number }; Returns: boolean
                           },
"puede_pasar_lista_sesion":
{ Args: { "p_sesion_id": number }; Returns: boolean
                           },
"quitar_aviso":
{ Args: { "p_endpoint": string }; Returns: undefined
                           },
"quitar_suscripciones":
{ Args: { "p_ids": (number)[] }; Returns: undefined
                           },
"reasignar_asistencia":
{ Args: { "p_alumno_destino_id": number,"p_asistencia_id": number }; Returns: undefined
                           },
"regenerar_codigo":
{ Args: { "p_alumno_id": number }; Returns: string
                           },
"registrar_aviso_alumno":
{ Args: { "p_codigo": string,"p_suscripcion": Json }; Returns: Json
                           },
"registrar_aviso_staff":
{ Args: { "p_suscripcion": Json }; Returns: undefined
                           },
"resumen_admin":
{ Args: { "p_faltas_seguidas"?: number }; Returns: Json
                           },
"resumen_catequesis":
{ Args: { "p_comunidad_id": number }; Returns: {
              "activo": boolean,"alumno_id": number,"estado": Database["public"]['Enums']["estado_catequesis"],"motivo": string,"nombre_completo": string,"sesion_id": number
            }[]
                           },
"resumen_guia":
{ Args: { "p_faltas_seguidas"?: number }; Returns: Json
                           },
"resumen_semana":
{ Args: { "p_semana": number }; Returns: {
              "alumno": string,"alumno_id": number,"comunidad": string,"comunidad_id": number,"estado": string,"motivo": string,"programa": Database["public"]['Enums']["programa"]
            }[]
                           },
"revisar_asistencia":
{ Args: { "p_accion": string,"p_asistencia_id": number,"p_motivo"?: string }; Returns: Database["public"]['Enums']["estado_asistencia"]
                           },
"semana_de_domingo":
{ Args: { "p_domingo": string,"p_fecha_inicio": string }; Returns: number
                           },
"semana_reciente":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"sesiones_de_comunidad":
{ Args: { "p_comunidad_id": number }; Returns: {
              "alumnos_activos": number,"creada_por": number,"faltas": number,"fecha": string,"id": number,"justificadas": number,"presentes": number,"tardanzas": number,"titulo": string
            }[]
                           },
"staff_actual_id":
{ Args: Record<PropertyKey, never>; Returns: number
                           }
          }
          Enums: {
            "actividad": "misa"|"catequesis","estado_asistencia": "pendiente"|"validado"|"rechazado"|"inasistencia"|"justificada","estado_catequesis": "presente"|"tardanza"|"falta"|"justificada","funcion_comunidad": "guia"|"catequista","programa": "confirmacion"|"primera_comunion","rol_staff": "admin"|"guia"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "actividad": ["misa", "catequesis"],"estado_asistencia": ["pendiente", "validado", "rechazado", "inasistencia", "justificada"],"estado_catequesis": ["presente", "tardanza", "falta", "justificada"],"funcion_comunidad": ["guia", "catequista"],"programa": ["confirmacion", "primera_comunion"],"rol_staff": ["admin", "guia"]
          }
        }
} as const
