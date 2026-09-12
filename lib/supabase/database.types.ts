export type Json =
  | boolean
  | number
  | string
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      stores: {
        Row: {
          address: string;
          city: string;
          code: string;
          created_at: string;
          employees_count: number;
          id: string;
          is_active: boolean;
          manager_name: string;
          name: string;
          opening_date: string;
          ownership_type: Database["public"]["Enums"]["store_ownership_type"];
          state: string;
          status: Database["public"]["Enums"]["store_status"];
          unit_type: Database["public"]["Enums"]["store_unit_type"];
          updated_at: string;
        };
        Insert: {
          address: string;
          city: string;
          code: string;
          created_at?: string;
          employees_count: number;
          id?: string;
          is_active?: boolean;
          manager_name: string;
          name: string;
          opening_date: string;
          ownership_type: Database["public"]["Enums"]["store_ownership_type"];
          state: string;
          status?: Database["public"]["Enums"]["store_status"];
          unit_type: Database["public"]["Enums"]["store_unit_type"];
          updated_at?: string;
        };
        Update: {
          address?: string;
          city?: string;
          code?: string;
          created_at?: string;
          employees_count?: number;
          id?: string;
          is_active?: boolean;
          manager_name?: string;
          name?: string;
          opening_date?: string;
          ownership_type?: Database["public"]["Enums"]["store_ownership_type"];
          state?: string;
          status?: Database["public"]["Enums"]["store_status"];
          unit_type?: Database["public"]["Enums"]["store_unit_type"];
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: {
      store_ownership_type: "FRANCHISED" | "OWNED";
      store_status: "ACTIVE" | "ATTENTION" | "CRITICAL" | "INACTIVE";
      store_unit_type: "EXPRESS" | "MALL" | "STREET";
    };
    CompositeTypes: Record<never, never>;
  };
};

export type StoreRow = Database["public"]["Tables"]["stores"]["Row"];
