export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      apodos_porra: {
        Row: {
          apodo: string | null;
          cambiado_en: string | null;
          creado_en: string;
          perfil_id: string;
        };
        ComputedFields: never;
        Insert: {
          apodo?: string | null;
          cambiado_en?: string | null;
          creado_en?: string;
          perfil_id?: string;
        };
        Update: {
          apodo?: string | null;
          cambiado_en?: string | null;
          creado_en?: string;
          perfil_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "apodos_porra_perfil_id_fkey";
            columns: ["perfil_id"];
            isOneToOne: true;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      club: {
        Row: {
          actualizado_en: string;
          campo: string | null;
          email: string | null;
          email_privacidad: string | null;
          historia_club: string | null;
          historia_trelle: string | null;
          id: boolean;
          telefono: string | null;
          titular_cif: string | null;
          titular_domicilio: string | null;
          titular_nombre: string | null;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          campo?: string | null;
          email?: string | null;
          email_privacidad?: string | null;
          historia_club?: string | null;
          historia_trelle?: string | null;
          id?: boolean;
          telefono?: string | null;
          titular_cif?: string | null;
          titular_domicilio?: string | null;
          titular_nombre?: string | null;
        };
        Update: {
          actualizado_en?: string;
          campo?: string | null;
          email?: string | null;
          email_privacidad?: string | null;
          historia_club?: string | null;
          historia_trelle?: string | null;
          id?: boolean;
          telefono?: string | null;
          titular_cif?: string | null;
          titular_domicilio?: string | null;
          titular_nombre?: string | null;
        };
        Relationships: [];
      };
      clasificacion: {
        Row: {
          actualizada_en: string;
          empatados: number;
          equipo: string;
          ganados: number;
          id: string;
          jugados: number;
          perdidos: number;
          posicion: number;
          puntos: number;
          sancion: number;
          temporada: number;
          ultimos: string;
          zona: string | null;
        };
        ComputedFields: never;
        Insert: {
          actualizada_en?: string;
          empatados: number;
          equipo: string;
          ganados: number;
          id?: string;
          jugados: number;
          perdidos: number;
          posicion: number;
          puntos: number;
          sancion?: number;
          temporada: number;
          ultimos?: string;
          zona?: string | null;
        };
        Update: {
          actualizada_en?: string;
          empatados?: number;
          equipo?: string;
          ganados?: number;
          id?: string;
          jugados?: number;
          perdidos?: number;
          posicion?: number;
          puntos?: number;
          sancion?: number;
          temporada?: number;
          ultimos?: string;
          zona?: string | null;
        };
        Relationships: [];
      };
      cuerpo_tecnico: {
        Row: {
          cargo: string;
          creado_en: string;
          id: string;
          nombre: string;
          orden: number;
        };
        ComputedFields: never;
        Insert: {
          cargo: string;
          creado_en?: string;
          id?: string;
          nombre: string;
          orden?: number;
        };
        Update: {
          cargo?: string;
          creado_en?: string;
          id?: string;
          nombre?: string;
          orden?: number;
        };
        Relationships: [];
      };
      directiva: {
        Row: {
          cargo: string;
          creado_en: string;
          id: string;
          nombre: string;
          orden: number;
        };
        ComputedFields: never;
        Insert: {
          cargo: string;
          creado_en?: string;
          id?: string;
          nombre: string;
          orden?: number;
        };
        Update: {
          cargo?: string;
          creado_en?: string;
          id?: string;
          nombre?: string;
          orden?: number;
        };
        Relationships: [];
      };
      estadisticas_partido: {
        Row: {
          asistencias: number;
          creado_en: string;
          goles: number;
          goles_encajados: number;
          id: string;
          jugador_id: string;
          minutos: number;
          partido_id: string;
          tarjeta_roja: boolean;
          tarjetas_amarillas: number;
          titular: boolean;
        };
        ComputedFields: never;
        Insert: {
          asistencias?: number;
          creado_en?: string;
          goles?: number;
          goles_encajados?: number;
          id?: string;
          jugador_id: string;
          minutos?: number;
          partido_id: string;
          tarjeta_roja?: boolean;
          tarjetas_amarillas?: number;
          titular?: boolean;
        };
        Update: {
          asistencias?: number;
          creado_en?: string;
          goles?: number;
          goles_encajados?: number;
          id?: string;
          jugador_id?: string;
          minutos?: number;
          partido_id?: string;
          tarjeta_roja?: boolean;
          tarjetas_amarillas?: number;
          titular?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "estadisticas_partido_jugador_id_fkey";
            columns: ["jugador_id"];
            isOneToOne: false;
            referencedRelation: "jugadores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "estadisticas_partido_jugador_id_fkey";
            columns: ["jugador_id"];
            isOneToOne: false;
            referencedRelation: "jugadores_publicos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "estadisticas_partido_partido_id_fkey";
            columns: ["partido_id"];
            isOneToOne: false;
            referencedRelation: "partidos";
            referencedColumns: ["id"];
          },
        ];
      };
      jugadores: {
        Row: {
          apellidos: string;
          apodo: string | null;
          creado_en: string;
          dorsal: number;
          estado: Database["public"]["Enums"]["estado_jugador"];
          foto: string | null;
          id: string;
          nombre: string;
          posicion: Database["public"]["Enums"]["posicion_jugador"];
        };
        ComputedFields: never;
        Insert: {
          apellidos: string;
          apodo?: string | null;
          creado_en?: string;
          dorsal: number;
          estado?: Database["public"]["Enums"]["estado_jugador"];
          foto?: string | null;
          id?: string;
          nombre: string;
          posicion: Database["public"]["Enums"]["posicion_jugador"];
        };
        Update: {
          apellidos?: string;
          apodo?: string | null;
          creado_en?: string;
          dorsal?: number;
          estado?: Database["public"]["Enums"]["estado_jugador"];
          foto?: string | null;
          id?: string;
          nombre?: string;
          posicion?: Database["public"]["Enums"]["posicion_jugador"];
        };
        Relationships: [];
      };
      noticias: {
        Row: {
          actualizado_en: string;
          creado_en: string;
          cuerpo: string;
          foto: string | null;
          id: string;
          publicada_en: string | null;
          resumen: string | null;
          titulo: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          creado_en?: string;
          cuerpo: string;
          foto?: string | null;
          id?: string;
          publicada_en?: string | null;
          resumen?: string | null;
          titulo: string;
        };
        Update: {
          actualizado_en?: string;
          creado_en?: string;
          cuerpo?: string;
          foto?: string | null;
          id?: string;
          publicada_en?: string | null;
          resumen?: string | null;
          titulo?: string;
        };
        Relationships: [];
      };
      partidos: {
        Row: {
          alineacion_registrada_en: string | null;
          campo: string | null;
          competicion: string | null;
          condicion: Database["public"]["Enums"]["condicion_partido"];
          creado_en: string;
          estado: Database["public"]["Enums"]["estado_partido"];
          fecha_hora: string;
          goles_contra: number | null;
          goles_favor: number | null;
          id: string;
          rival: string;
        };
        ComputedFields: never;
        Insert: {
          alineacion_registrada_en?: string | null;
          campo?: string | null;
          competicion?: string | null;
          condicion: Database["public"]["Enums"]["condicion_partido"];
          creado_en?: string;
          estado?: Database["public"]["Enums"]["estado_partido"];
          fecha_hora: string;
          goles_contra?: number | null;
          goles_favor?: number | null;
          id?: string;
          rival: string;
        };
        Update: {
          alineacion_registrada_en?: string | null;
          campo?: string | null;
          competicion?: string | null;
          condicion?: Database["public"]["Enums"]["condicion_partido"];
          creado_en?: string;
          estado?: Database["public"]["Enums"]["estado_partido"];
          fecha_hora?: string;
          goles_contra?: number | null;
          goles_favor?: number | null;
          id?: string;
          rival?: string;
        };
        Relationships: [];
      };
      perfiles: {
        Row: {
          creado_en: string;
          id: string;
          rol: Database["public"]["Enums"]["rol_usuario"];
        };
        ComputedFields: never;
        Insert: {
          creado_en?: string;
          id: string;
          rol?: Database["public"]["Enums"]["rol_usuario"];
        };
        Update: {
          creado_en?: string;
          id?: string;
          rol?: Database["public"]["Enums"]["rol_usuario"];
        };
        Relationships: [];
      };
      productos: {
        Row: {
          creado_en: string;
          descripcion: string | null;
          foto: string | null;
          fotos: string[];
          id: string;
          nombre: string;
          orden: number;
          precio_orientativo: number | null;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          creado_en?: string;
          descripcion?: string | null;
          foto?: string | null;
          fotos?: string[];
          id?: string;
          nombre: string;
          orden?: number;
          precio_orientativo?: number | null;
          visible?: boolean;
        };
        Update: {
          creado_en?: string;
          descripcion?: string | null;
          foto?: string | null;
          fotos?: string[];
          id?: string;
          nombre?: string;
          orden?: number;
          precio_orientativo?: number | null;
          visible?: boolean;
        };
        Relationships: [];
      };
      pronosticos: {
        Row: {
          actualizado_en: string;
          creado_en: string;
          goles_contra: number;
          goles_favor: number;
          partido_id: string;
          perfil_id: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          creado_en?: string;
          goles_contra: number;
          goles_favor: number;
          partido_id: string;
          perfil_id?: string;
        };
        Update: {
          actualizado_en?: string;
          creado_en?: string;
          goles_contra?: number;
          goles_favor?: number;
          partido_id?: string;
          perfil_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "pronosticos_partido_id_fkey";
            columns: ["partido_id"];
            isOneToOne: false;
            referencedRelation: "partidos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pronosticos_perfil_id_fkey";
            columns: ["perfil_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      votos: {
        Row: {
          categoria: Database["public"]["Enums"]["categoria_votacion"];
          creado_en: string;
          id: string;
          jugador_id: string;
          partido_id: string;
          perfil_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          categoria: Database["public"]["Enums"]["categoria_votacion"];
          creado_en?: string;
          id?: string;
          jugador_id: string;
          partido_id: string;
          perfil_id?: string | null;
        };
        Update: {
          categoria?: Database["public"]["Enums"]["categoria_votacion"];
          creado_en?: string;
          id?: string;
          jugador_id?: string;
          partido_id?: string;
          perfil_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "votos_jugador_id_fkey";
            columns: ["jugador_id"];
            isOneToOne: false;
            referencedRelation: "jugadores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "votos_jugador_id_fkey";
            columns: ["jugador_id"];
            isOneToOne: false;
            referencedRelation: "jugadores_publicos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "votos_partido_id_fkey";
            columns: ["partido_id"];
            isOneToOne: false;
            referencedRelation: "partidos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "votos_perfil_id_fkey";
            columns: ["perfil_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      jugadores_publicos: {
        Row: {
          activo: boolean | null;
          apellidos: string | null;
          apodo: string | null;
          dorsal: number | null;
          foto: string | null;
          id: string | null;
          nombre: string | null;
          posicion: Database["public"]["Enums"]["posicion_jugador"] | null;
        };
        ComputedFields: never;
        Insert: {
          activo?: never;
          apellidos?: string | null;
          apodo?: string | null;
          dorsal?: number | null;
          foto?: string | null;
          id?: string | null;
          nombre?: string | null;
          posicion?: Database["public"]["Enums"]["posicion_jugador"] | null;
        };
        Update: {
          activo?: never;
          apellidos?: string | null;
          apodo?: string | null;
          dorsal?: number | null;
          foto?: string | null;
          id?: string | null;
          nombre?: string | null;
          posicion?: Database["public"]["Enums"]["posicion_jugador"] | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      apuntar_intento: { Args: { p_accion: string; p_clave: string }; Returns: undefined };
      borrar_mi_cuenta: { Args: Record<PropertyKey, never>; Returns: undefined };
      avisos_marcar_enviado: { Args: { p_clave: string; p_secreto: string }; Returns: boolean };
      avisos_quitar_caducadas: { Args: { p_endpoints: string[]; p_secreto: string }; Returns: number };
      avisos_resumen: {
        Args: { p_secreto: string };
        Returns: { suscripciones: number; tipo: string }[];
      };
      avisos_suscripciones: {
        Args: { p_secreto: string; p_tipo: string };
        Returns: { auth: string; endpoint: string; p256dh: string }[];
      };
      clasificacion_porra: {
        Args: { p_temporada: number };
        Returns: {
          aciertos: number;
          apodo: string;
          exactos: number;
          pronosticos: number;
          puntos: number;
        }[];
      };
      apodo_reservado: { Args: { p_apodo: string }; Returns: boolean };
      es_partido_de_liga: { Args: { p_competicion: string | null }; Returns: boolean };
      guardar_apodo_porra: { Args: { p_apodo: string }; Returns: string };
      guardar_pronostico: {
        Args: { p_goles_contra: number; p_goles_favor: number; p_partido_id: string };
        Returns: undefined;
      };
      porra_abierta: { Args: { p_partido_id: string }; Returns: boolean };
      puntos_pronostico: {
        Args: { p_contra: number; p_favor: number; p_real_contra: number; p_real_favor: number };
        Returns: number;
      };
      quitar_apodo_porra: { Args: { p_apodo: string }; Returns: undefined };
      resumen_porra: {
        Args: { p_partido_id: string };
        Returns: {
          apuestas: number;
          derrota: number | null;
          empate: number | null;
          exactos: string[] | null;
          victoria: number | null;
        }[];
      };
      consultar_votacion: {
        Args: { p_partido_id: string };
        Returns: {
          cierre: string;
          estado: Database["public"]["Enums"]["estado_votacion"];
        }[];
      };
      diferencia_sin_votacion: { Args: Record<PropertyKey, never>; Returns: number };
      es_administrador: { Args: Record<PropertyKey, never>; Returns: boolean };
      es_candidato: {
        Args: {
          p_categoria: Database["public"]["Enums"]["categoria_votacion"];
          p_jugador_id: string;
          p_partido_id: string;
        };
        Returns: boolean;
      };
      estadisticas_jugadores: {
        Args: { p_temporada: number };
        Returns: {
          asistencias: number;
          convocatorias: number;
          goles: number;
          goles_encajados: number;
          jugador_id: string;
          minutos: number;
          partidos_jugados: number;
          tarjetas_amarillas: number;
          tarjetas_rojas: number;
          titularidades: number;
        }[];
      };
      guardar_alineacion: { Args: { p_filas: Json; p_partido_id: string }; Returns: undefined };
      guardar_suscripcion_avisos: {
        Args: { p_auth: string; p_endpoint: string; p_p256dh: string; p_tipos: string[] | null };
        Returns: undefined;
      };
      guardar_clasificacion: { Args: { p_filas: Json; p_temporada: number }; Returns: undefined };
      inicio_temporada: { Args: { p_temporada: number }; Returns: string };
      intentos_agotados: { Args: { p_accion: string; p_clave: string }; Returns: boolean };
      ranking_votaciones: {
        Args: { p_temporada: number };
        Returns: {
          categoria: Database["public"]["Enums"]["categoria_votacion"];
          jugador_id: string;
          victorias: number;
          votos: number;
        }[];
      };
      quitar_suscripcion_avisos: { Args: { p_endpoint: string }; Returns: undefined };
      resultados_votacion: {
        Args: { p_partido_id: string };
        Returns: {
          categoria: Database["public"]["Enums"]["categoria_votacion"];
          jugador_id: string;
          votos: number;
        }[];
      };
      votacion_abierta: { Args: { p_partido_id: string }; Returns: boolean };
      tipos_suscripcion_avisos: { Args: { p_endpoint: string }; Returns: string[] | null };
      votar: {
        Args: {
          p_categoria: Database["public"]["Enums"]["categoria_votacion"];
          p_jugador_id: string;
          p_partido_id: string;
        };
        Returns: undefined;
      };
    };
    Enums: {
      categoria_votacion: "mvp" | "mejor_suplente" | "compromiso";
      condicion_partido: "local" | "visitante";
      estado_jugador: "disponible" | "lesionado" | "sancionado" | "baja";
      estado_partido: "programado" | "jugado" | "aplazado";
      estado_votacion: "pendiente" | "abierta" | "cerrada" | "sin_votacion";
      posicion_jugador: "portero" | "defensa" | "centrocampista" | "delantero";
      rol_usuario: "aficionado" | "administrador";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      categoria_votacion: ["mvp", "mejor_suplente", "compromiso"],
      condicion_partido: ["local", "visitante"],
      estado_jugador: ["disponible", "lesionado", "sancionado", "baja"],
      estado_partido: ["programado", "jugado", "aplazado"],
      estado_votacion: ["pendiente", "abierta", "cerrada", "sin_votacion"],
      posicion_jugador: ["portero", "defensa", "centrocampista", "delantero"],
      rol_usuario: ["aficionado", "administrador"],
    },
  },
} as const;
