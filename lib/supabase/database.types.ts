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
      action_plan_tasks: {
        Row: {
          action_plan_id: string;
          completed_at: string | null;
          created_at: string;
          description: string | null;
          due_date: string | null;
          id: string;
          responsible_name: string | null;
          status: Database["public"]["Enums"]["action_plan_task_status"];
          title: string;
          updated_at: string;
        };
        Insert: {
          action_plan_id: string;
          completed_at?: string | null;
          created_at?: string;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          responsible_name?: string | null;
          status?: Database["public"]["Enums"]["action_plan_task_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          action_plan_id?: string;
          completed_at?: string | null;
          created_at?: string;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          responsible_name?: string | null;
          status?: Database["public"]["Enums"]["action_plan_task_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "action_plan_tasks_action_plan_id_fkey";
            columns: ["action_plan_id"];
            isOneToOne: false;
            referencedRelation: "action_plans";
            referencedColumns: ["id"];
          },
        ];
      };
      action_plans: {
        Row: {
          action_description: string;
          category: string | null;
          completed_at: string | null;
          cost: number | null;
          created_at: string;
          due_date: string;
          id: string;
          origin: string;
          priority: Database["public"]["Enums"]["action_plan_priority"];
          problem: string;
          responsible_name: string;
          result: string | null;
          status: Database["public"]["Enums"]["action_plan_status"];
          store_id: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          action_description: string;
          category?: string | null;
          completed_at?: string | null;
          cost?: number | null;
          created_at?: string;
          due_date: string;
          id?: string;
          origin?: string;
          priority?: Database["public"]["Enums"]["action_plan_priority"];
          problem: string;
          responsible_name: string;
          result?: string | null;
          status?: Database["public"]["Enums"]["action_plan_status"];
          store_id: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          action_description?: string;
          category?: string | null;
          completed_at?: string | null;
          cost?: number | null;
          created_at?: string;
          due_date?: string;
          id?: string;
          origin?: string;
          priority?: Database["public"]["Enums"]["action_plan_priority"];
          problem?: string;
          responsible_name?: string;
          result?: string | null;
          status?: Database["public"]["Enums"]["action_plan_status"];
          store_id?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "action_plans_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      action_categories: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      audit_items: {
        Row: {
          audit_id: string;
          created_at: string;
          description: string | null;
          id: string;
          is_required: boolean;
          notes: string | null;
          result: Database["public"]["Enums"]["audit_item_result"] | null;
          sort_order: number;
          source_checklist_item_id: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          audit_id: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_required?: boolean;
          notes?: string | null;
          result?: Database["public"]["Enums"]["audit_item_result"] | null;
          sort_order: number;
          source_checklist_item_id?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          audit_id?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_required?: boolean;
          notes?: string | null;
          result?: Database["public"]["Enums"]["audit_item_result"] | null;
          sort_order?: number;
          source_checklist_item_id?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "audit_items_audit_id_fkey";
            columns: ["audit_id"];
            isOneToOne: false;
            referencedRelation: "audits";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "audit_items_source_checklist_item_id_fkey";
            columns: ["source_checklist_item_id"];
            isOneToOne: false;
            referencedRelation: "checklist_template_items";
            referencedColumns: ["id"];
          },
        ];
      };
      audits: {
        Row: {
          audit_date: string;
          checklist_template_id: string;
          completed_at: string | null;
          created_at: string;
          id: string;
          notes: string | null;
          responsible_name: string;
          status: Database["public"]["Enums"]["audit_status"];
          store_id: string;
          template_name_snapshot: string;
          updated_at: string;
        };
        Insert: {
          audit_date: string;
          checklist_template_id: string;
          completed_at?: string | null;
          created_at?: string;
          id?: string;
          notes?: string | null;
          responsible_name: string;
          status?: Database["public"]["Enums"]["audit_status"];
          store_id: string;
          template_name_snapshot: string;
          updated_at?: string;
        };
        Update: {
          audit_date?: string;
          checklist_template_id?: string;
          completed_at?: string | null;
          created_at?: string;
          id?: string;
          notes?: string | null;
          responsible_name?: string;
          status?: Database["public"]["Enums"]["audit_status"];
          store_id?: string;
          template_name_snapshot?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "audits_checklist_template_id_fkey";
            columns: ["checklist_template_id"];
            isOneToOne: false;
            referencedRelation: "checklist_templates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "audits_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      checklist_template_items: {
        Row: {
          checklist_template_id: string;
          created_at: string;
          description: string | null;
          id: string;
          is_required: boolean;
          sort_order: number;
          title: string;
          updated_at: string;
        };
        Insert: {
          checklist_template_id: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_required?: boolean;
          sort_order: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          checklist_template_id?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_required?: boolean;
          sort_order?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "checklist_template_items_checklist_template_id_fkey";
            columns: ["checklist_template_id"];
            isOneToOne: false;
            referencedRelation: "checklist_templates";
            referencedColumns: ["id"];
          },
        ];
      };
      checklist_categories: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      checklist_templates: {
        Row: {
          category: string | null;
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          category?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          category?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      change_history: {
        Row: {
          action: "CREATED" | "UPDATED" | "STATUS_CHANGED" | "DELETED" | "RESTORED" | "VERSION_RESTORED";
          actor_user_id: string | null;
          after_data: Json | null;
          before_data: Json | null;
          entity_id: string;
          entity_type: string;
          id: string;
          metadata: Json | null;
          occurred_at: string;
          reverted_from_history_id: string | null;
        };
        Insert: {
          action: "CREATED" | "UPDATED" | "STATUS_CHANGED" | "DELETED" | "RESTORED" | "VERSION_RESTORED";
          actor_user_id?: string | null;
          after_data?: Json | null;
          before_data?: Json | null;
          entity_id: string;
          entity_type: string;
          id?: string;
          metadata?: Json | null;
          occurred_at?: string;
          reverted_from_history_id?: string | null;
        };
        Update: never;
        Relationships: [];
      };
      commercial_metrics: {
        Row: {
          average_ticket: number | null;
          created_at: string;
          data_import_id: string | null;
          id: string;
          metric_date: string;
          product_sales: number | null;
          revenue: number;
          revenue_last_year: number | null;
          store_id: string;
          target_revenue: number | null;
          transaction_count: number | null;
          updated_at: string;
        };
        Insert: {
          average_ticket?: number | null;
          created_at?: string;
          data_import_id?: string | null;
          id?: string;
          metric_date: string;
          product_sales?: number | null;
          revenue: number;
          revenue_last_year?: number | null;
          store_id: string;
          target_revenue?: number | null;
          transaction_count?: number | null;
          updated_at?: string;
        };
        Update: {
          average_ticket?: number | null;
          created_at?: string;
          data_import_id?: string | null;
          id?: string;
          metric_date?: string;
          product_sales?: number | null;
          revenue?: number;
          revenue_last_year?: number | null;
          store_id?: string;
          target_revenue?: number | null;
          transaction_count?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "commercial_metrics_data_import_id_fkey";
            columns: ["data_import_id"];
            isOneToOne: false;
            referencedRelation: "data_imports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "commercial_metrics_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      data_import_errors: {
        Row: {
          created_at: string;
          error_code: string;
          error_message: string;
          field_name: string | null;
          id: string;
          import_id: string;
          raw_value: string | null;
          row_number: number;
        };
        Insert: {
          created_at?: string;
          error_code: string;
          error_message: string;
          field_name?: string | null;
          id?: string;
          import_id: string;
          raw_value?: string | null;
          row_number: number;
        };
        Update: {
          created_at?: string;
          error_code?: string;
          error_message?: string;
          field_name?: string | null;
          id?: string;
          import_id?: string;
          raw_value?: string | null;
          row_number?: number;
        };
        Relationships: [
          {
            foreignKeyName: "data_import_errors_import_id_fkey";
            columns: ["import_id"];
            isOneToOne: false;
            referencedRelation: "data_imports";
            referencedColumns: ["id"];
          },
        ];
      };
      data_imports: {
        Row: {
          completed_at: string | null;
          created_at: string;
          deleted_at: string | null;
          failure_message: string | null;
          id: string;
          import_type: Database["public"]["Enums"]["data_import_type"];
          inserted_rows: number;
          original_file_name: string;
          rejected_rows: number;
          reversal_tracking_complete: boolean;
          started_at: string;
          status: Database["public"]["Enums"]["data_import_status"];
          total_rows: number;
          updated_rows: number;
        };
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          failure_message?: string | null;
          id?: string;
          import_type: Database["public"]["Enums"]["data_import_type"];
          inserted_rows?: number;
          original_file_name: string;
          rejected_rows?: number;
          reversal_tracking_complete?: boolean;
          started_at?: string;
          status?: Database["public"]["Enums"]["data_import_status"];
          total_rows: number;
          updated_rows?: number;
        };
        Update: {
          completed_at?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          failure_message?: string | null;
          id?: string;
          import_type?: Database["public"]["Enums"]["data_import_type"];
          inserted_rows?: number;
          original_file_name?: string;
          rejected_rows?: number;
          reversal_tracking_complete?: boolean;
          started_at?: string;
          status?: Database["public"]["Enums"]["data_import_status"];
          total_rows?: number;
          updated_rows?: number;
        };
        Relationships: [];
      };
      data_import_changes: {
        Row: {
          after_data: Json;
          before_data: Json | null;
          created_at: string;
          id: string;
          import_id: string;
          metric_date: string;
          metric_id: string;
          operation: "CREATED" | "UPDATED";
          store_id: string;
        };
        Insert: {
          after_data: Json;
          before_data?: Json | null;
          created_at?: string;
          id?: string;
          import_id: string;
          metric_date: string;
          metric_id: string;
          operation: "CREATED" | "UPDATED";
          store_id: string;
        };
        Update: {
          after_data?: Json;
          before_data?: Json | null;
          created_at?: string;
          id?: string;
          import_id?: string;
          metric_date?: string;
          metric_id?: string;
          operation?: "CREATED" | "UPDATED";
          store_id?: string;
        };
        Relationships: [];
      };
      store_property_types: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      store_unit_types: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      stores: {
        Row: {
          address: string;
          city: string;
          code: string;
          created_at: string;
          deleted_at: string | null;
          employees_count: number;
          id: string;
          is_active: boolean;
          logo_path: string | null;
          manager_name: string;
          name: string;
          opening_date: string;
          ownership_type: string;
          state: string;
          status: Database["public"]["Enums"]["store_status"];
          unit_type: string;
          updated_at: string;
        };
        Insert: {
          address: string;
          city: string;
          code: string;
          created_at?: string;
          deleted_at?: string | null;
          employees_count: number;
          id?: string;
          is_active?: boolean;
          logo_path?: string | null;
          manager_name: string;
          name: string;
          opening_date: string;
          ownership_type: string;
          state: string;
          status?: Database["public"]["Enums"]["store_status"];
          unit_type: string;
          updated_at?: string;
        };
        Update: {
          address?: string;
          city?: string;
          code?: string;
          created_at?: string;
          deleted_at?: string | null;
          employees_count?: number;
          id?: string;
          is_active?: boolean;
          logo_path?: string | null;
          manager_name?: string;
          name?: string;
          opening_date?: string;
          ownership_type?: string;
          state?: string;
          status?: Database["public"]["Enums"]["store_status"];
          unit_type?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      visit_types: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      field_visits: {
        Row: {
          completed_at: string | null;
          created_at: string;
          findings: string | null;
          id: string;
          next_steps: string | null;
          notes: string | null;
          objective: string;
          responsible_name: string;
          scheduled_end_at: string | null;
          scheduled_start_at: string;
          started_at: string | null;
          status: Database["public"]["Enums"]["visit_status"];
          store_id: string;
          updated_at: string;
          visit_type_id: string;
          visit_type_name_snapshot: string;
        };
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          findings?: string | null;
          id?: string;
          next_steps?: string | null;
          notes?: string | null;
          objective: string;
          responsible_name: string;
          scheduled_end_at?: string | null;
          scheduled_start_at: string;
          started_at?: string | null;
          status?: Database["public"]["Enums"]["visit_status"];
          store_id: string;
          updated_at?: string;
          visit_type_id: string;
          visit_type_name_snapshot: string;
        };
        Update: {
          completed_at?: string | null;
          created_at?: string;
          findings?: string | null;
          id?: string;
          next_steps?: string | null;
          notes?: string | null;
          objective?: string;
          responsible_name?: string;
          scheduled_end_at?: string | null;
          scheduled_start_at?: string;
          started_at?: string | null;
          status?: Database["public"]["Enums"]["visit_status"];
          store_id?: string;
          updated_at?: string;
          visit_type_id?: string;
          visit_type_name_snapshot?: string;
        };
        Relationships: [
          {
            foreignKeyName: "field_visits_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "field_visits_visit_type_id_fkey";
            columns: ["visit_type_id"];
            isOneToOne: false;
            referencedRelation: "visit_types";
            referencedColumns: ["id"];
          },
        ];
      };
      maintenance_types: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      maintenance_requests: {
        Row: {
          completed_at: string | null;
          created_at: string;
          description: string;
          due_date: string | null;
          estimated_cost: number | null;
          final_cost: number | null;
          id: string;
          maintenance_type_id: string;
          maintenance_type_name_snapshot: string;
          opened_at: string;
          priority: Database["public"]["Enums"]["maintenance_priority"];
          resolution: string | null;
          responsible_name: string | null;
          status: Database["public"]["Enums"]["maintenance_status"];
          store_id: string;
          supplier_id: string | null;
          supplier_name: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          description: string;
          due_date?: string | null;
          estimated_cost?: number | null;
          final_cost?: number | null;
          id?: string;
          maintenance_type_id: string;
          maintenance_type_name_snapshot: string;
          opened_at?: string;
          priority?: Database["public"]["Enums"]["maintenance_priority"];
          resolution?: string | null;
          responsible_name?: string | null;
          status?: Database["public"]["Enums"]["maintenance_status"];
          store_id: string;
          supplier_id?: string | null;
          supplier_name?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["maintenance_requests"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "maintenance_requests_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "maintenance_requests_maintenance_type_id_fkey";
            columns: ["maintenance_type_id"];
            isOneToOne: false;
            referencedRelation: "maintenance_types";
            referencedColumns: ["id"];
          },
        ];
      };
      maintenance_updates: {
        Row: {
          created_at: string;
          from_status: Database["public"]["Enums"]["maintenance_status"] | null;
          id: string;
          maintenance_request_id: string;
          note: string | null;
          to_status: Database["public"]["Enums"]["maintenance_status"] | null;
          update_type: string;
        };
        Insert: {
          created_at?: string;
          from_status?:
            Database["public"]["Enums"]["maintenance_status"] | null;
          id?: string;
          maintenance_request_id: string;
          note?: string | null;
          to_status?: Database["public"]["Enums"]["maintenance_status"] | null;
          update_type: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["maintenance_updates"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "maintenance_updates_maintenance_request_id_fkey";
            columns: ["maintenance_request_id"];
            isOneToOne: false;
            referencedRelation: "maintenance_requests";
            referencedColumns: ["id"];
          },
        ];
      };
      document_categories: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      documents: {
        Row: {
          action_plan_id: string | null;
          audit_id: string | null;
          created_at: string;
          description: string | null;
          document_category_id: string | null;
          document_category_name_snapshot: string | null;
          document_date: string | null;
          expires_on: string | null;
          field_visit_id: string | null;
          file_path: string;
          file_size_bytes: number;
          id: string;
          is_archived: boolean;
          maintenance_request_id: string | null;
          mime_type: string;
          original_file_name: string;
          store_id: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          action_plan_id?: string | null;
          audit_id?: string | null;
          created_at?: string;
          description?: string | null;
          document_category_id?: string | null;
          document_category_name_snapshot?: string | null;
          document_date?: string | null;
          expires_on?: string | null;
          field_visit_id?: string | null;
          file_path: string;
          file_size_bytes: number;
          id?: string;
          is_archived?: boolean;
          maintenance_request_id?: string | null;
          mime_type: string;
          original_file_name: string;
          store_id: string;
          title: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["documents"]["Insert"]>;
        Relationships: [];
      };
      supplier_categories: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: { is_active?: boolean; name?: string };
        Relationships: [];
      };
      suppliers: {
        Row: {
          address: string | null;
          city: string | null;
          cnpj: string | null;
          contact_name: string | null;
          created_at: string;
          email: string | null;
          id: string;
          is_active: boolean;
          legal_name: string | null;
          name: string;
          notes: string | null;
          phone: string | null;
          state: string | null;
          supplier_category_id: string | null;
          supplier_category_name_snapshot: string | null;
          updated_at: string;
          whatsapp: string | null;
        };
        Insert: {
          address?: string | null;
          city?: string | null;
          cnpj?: string | null;
          contact_name?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          legal_name?: string | null;
          name: string;
          notes?: string | null;
          phone?: string | null;
          state?: string | null;
          supplier_category_id?: string | null;
          supplier_category_name_snapshot?: string | null;
          updated_at?: string;
          whatsapp?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["suppliers"]["Insert"]>;
        Relationships: [];
      };
      responsibles: {
        Row: {
          created_at: string;
          email: string | null;
          id: string;
          is_active: boolean;
          name: string;
          phone: string | null;
          role: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          phone?: string | null;
          role?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          phone?: string | null;
          role?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          password_initialized_at: string | null;
          role: "ADMIN" | "USER";
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          display_name?: string | null;
          password_initialized_at?: string | null;
          role?: "ADMIN" | "USER";
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          password_initialized_at?: string | null;
          role?: "ADMIN" | "USER";
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      soft_deleted_records: {
        Row: { deleted_at: string; entity_id: string; entity_type: string; record_name: string; store_name: string | null };
        Relationships: [];
      };
    };
    Functions: {
      create_audit_with_snapshot: {
        Args: {
          p_audit_date: string;
          p_notes?: string | null;
          p_responsible_name: string;
          p_store_id: string;
          p_template_id: string;
        };
        Returns: string;
      };
      apply_data_import_metric: {
        Args: {
          p_average_ticket: number | null;
          p_import_id: string;
          p_metric_date: string;
          p_product_sales: number | null;
          p_revenue: number;
          p_revenue_last_year: number | null;
          p_store_id: string;
          p_target_revenue: number | null;
          p_transaction_count: number | null;
        };
        Returns: string;
      };
      abort_data_import: {
        Args: { p_failure_message: string; p_import_id: string };
        Returns: boolean;
      };
      finalize_data_import: {
        Args: {
          p_import_id: string;
          p_inserted_rows: number;
          p_rejected_rows: number;
          p_status: Database["public"]["Enums"]["data_import_status"];
          p_updated_rows: number;
        };
        Returns: boolean;
      };
      restore_history_version: {
        Args: { p_history_id: string };
        Returns: boolean;
      };
      restore_soft_deleted_record: {
        Args: { p_entity_id: string; p_entity_type: string };
        Returns: boolean;
      };
      permanently_delete_soft_deleted_records: {
        Args: { p_actor_user_id: string; p_items: Json };
        Returns: number;
      };
      permanently_delete_soft_deleted_imports: {
        Args: { p_actor_user_id: string; p_import_ids: string[] };
        Returns: number;
      };
      permanently_delete_soft_deleted_document: {
        Args: { p_actor_user_id: string; p_document_id: string };
        Returns: string;
      };
      purge_change_history_events: {
        Args: { p_actor_user_id?: string | null; p_clear_all?: boolean; p_event_ids?: string[] | null };
        Returns: number;
      };
      soft_delete_record: {
        Args: { p_entity_id: string; p_entity_type: string };
        Returns: boolean;
      };
      is_current_user_admin: { Args: Record<never, never>; Returns: boolean };
    };
    Enums: {
      action_plan_priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
      action_plan_status: "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CANCELED";
      action_plan_task_status:
        "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELED";
      audit_item_result: "COMPLIANT" | "NON_COMPLIANT" | "NOT_APPLICABLE";
      audit_status: "DRAFT" | "IN_PROGRESS" | "COMPLETED" | "CANCELED";
      data_import_status:
        "COMPLETED" | "COMPLETED_WITH_ERRORS" | "FAILED" | "PROCESSING";
      data_import_type: "COMMERCIAL_METRICS";
      store_ownership_type: "FRANCHISED" | "OWNED";
      store_status: "ACTIVE" | "ATTENTION" | "CRITICAL" | "INACTIVE";
      store_unit_type: "EXPRESS" | "MALL" | "STREET";
      visit_status: "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELED";
      maintenance_priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
      maintenance_status:
        "OPEN" | "IN_PROGRESS" | "WAITING" | "COMPLETED" | "CANCELED";
    };
    CompositeTypes: Record<never, never>;
  };
};

export type StoreRow = Database["public"]["Tables"]["stores"]["Row"];
export type CommercialMetricRow =
  Database["public"]["Tables"]["commercial_metrics"]["Row"];
export type DataImportRow = Database["public"]["Tables"]["data_imports"]["Row"];
export type DataImportErrorRow =
  Database["public"]["Tables"]["data_import_errors"]["Row"];
