export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      account_closure_requests: {
        Row: {
          attempts: number
          channel: string
          comments: string
          consumed_at: string | null
          email: string
          expires_at: string
          phone: string | null
          reason: string
          request_id: string
          send_count: number
          started_at: string
          user_id: string
          verified_at: string | null
          window_started_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          channel: string
          comments?: string
          consumed_at?: string | null
          email: string
          expires_at?: string
          phone?: string | null
          reason: string
          request_id?: string
          send_count?: number
          started_at?: string
          user_id: string
          verified_at?: string | null
          window_started_at?: string
        }
        Update: {
          attempts?: number
          channel?: string
          comments?: string
          consumed_at?: string | null
          email?: string
          expires_at?: string
          phone?: string | null
          reason?: string
          request_id?: string
          send_count?: number
          started_at?: string
          user_id?: string
          verified_at?: string | null
          window_started_at?: string
        }
        Relationships: []
      }
      account_closures: {
        Row: {
          closed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string
          user_id: string
        }
        Update: {
          closed_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_action_idempotency: {
        Row: {
          action: string
          created_at: string
          idempotency_key: string
          response: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          idempotency_key: string
          response: NonNullable<Json>
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          idempotency_key?: string
          response?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      admin_notes: {
        Row: {
          created_at: string
          created_by: string
          entity_id: string
          entity_type: string
          id: string
          note: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          entity_id: string
          entity_type: string
          id?: string
          note: string
        }
        Update: {
          created_at?: string
          created_by?: string
          entity_id?: string
          entity_type?: string
          id?: string
          note?: string
        }
        Relationships: []
      }
      agent_conversation_audit: {
        Row: {
          agent_id: string
          agent_key: string
          call_successful: string | null
          conversation_id: string
          duration_secs: number | null
          fetched_at: string
          follow_up_reason: string | null
          needs_follow_up: boolean
          reviewed_at: string | null
          reviewed_by: string | null
          started_at: string | null
          status: string | null
          summary: string | null
          termination_reason: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          agent_key: string
          call_successful?: string | null
          conversation_id: string
          duration_secs?: number | null
          fetched_at?: string
          follow_up_reason?: string | null
          needs_follow_up?: boolean
          reviewed_at?: string | null
          reviewed_by?: string | null
          started_at?: string | null
          status?: string | null
          summary?: string | null
          termination_reason?: string | null
          title?: string | null
        }
        Update: {
          agent_id?: string
          agent_key?: string
          call_successful?: string | null
          conversation_id?: string
          duration_secs?: number | null
          fetched_at?: string
          follow_up_reason?: string | null
          needs_follow_up?: boolean
          reviewed_at?: string | null
          reviewed_by?: string | null
          started_at?: string | null
          status?: string | null
          summary?: string | null
          termination_reason?: string | null
          title?: string | null
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          city: string | null
          created_at: string
          event_category: string | null
          event_name: string
          id: string
          listing_id: string | null
          metadata: Json | null
          route: string | null
          session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          event_category?: string | null
          event_name: string
          id?: string
          listing_id?: string | null
          metadata?: Json | null
          route?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string
          event_category?: string | null
          event_name?: string
          id?: string
          listing_id?: string | null
          metadata?: Json | null
          route?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_events_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      app_feature_flags: {
        Row: {
          description: string | null
          enabled: boolean
          key: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          enabled?: boolean
          key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          description?: string | null
          enabled?: boolean
          key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      approve_application_events: {
        Row: {
          application_id: string
          event_hash: string
          id: string
          received_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          event_hash: string
          id?: string
          received_at?: string
          status: string
        }
        Update: {
          application_id?: string
          event_hash?: string
          id?: string
          received_at?: string
          status?: string
        }
        Relationships: []
      }
      asset_requests: {
        Row: {
          admin_notes: string | null
          asset_type: string
          assigned_to: string | null
          budget_max: number | null
          budget_min: number | null
          city: string
          created_at: string
          email: string | null
          end_date: string | null
          id: string
          intent: string | null
          is_public: boolean
          listing_id: string | null
          matched_listing_id: string | null
          name: string | null
          notes: string | null
          phone: string | null
          source_page: string | null
          start_date: string | null
          state: string | null
          status: string | null
          timeline: string | null
          title: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          asset_type: string
          assigned_to?: string | null
          budget_max?: number | null
          budget_min?: number | null
          city: string
          created_at?: string
          email?: string | null
          end_date?: string | null
          id?: string
          intent?: string | null
          is_public?: boolean
          listing_id?: string | null
          matched_listing_id?: string | null
          name?: string | null
          notes?: string | null
          phone?: string | null
          source_page?: string | null
          start_date?: string | null
          state?: string | null
          status?: string | null
          timeline?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          asset_type?: string
          assigned_to?: string | null
          budget_max?: number | null
          budget_min?: number | null
          city?: string
          created_at?: string
          email?: string | null
          end_date?: string | null
          id?: string
          intent?: string | null
          is_public?: boolean
          listing_id?: string | null
          matched_listing_id?: string | null
          name?: string | null
          notes?: string | null
          phone?: string | null
          source_page?: string | null
          start_date?: string | null
          state?: string | null
          status?: string | null
          timeline?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_requests_matched_listing_id_fkey"
            columns: ["matched_listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_requests_matched_listing_id_fkey"
            columns: ["matched_listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_alerts: {
        Row: {
          category: string | null
          created_at: string
          email: string
          id: string
          last_geocoded_at: string | null
          latitude: number | null
          longitude: number | null
          mode: string | null
          name: string | null
          notified_at: string | null
          phone: string | null
          radius_miles: number | null
          unsubscribed_at: string | null
          zip_code: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          email: string
          id?: string
          last_geocoded_at?: string | null
          latitude?: number | null
          longitude?: number | null
          mode?: string | null
          name?: string | null
          notified_at?: string | null
          phone?: string | null
          radius_miles?: number | null
          unsubscribed_at?: string | null
          zip_code: string
        }
        Update: {
          category?: string | null
          created_at?: string
          email?: string
          id?: string
          last_geocoded_at?: string | null
          latitude?: number | null
          longitude?: number | null
          mode?: string | null
          name?: string | null
          notified_at?: string | null
          phone?: string | null
          radius_miles?: number | null
          unsubscribed_at?: string | null
          zip_code?: string
        }
        Relationships: []
      }
      blocked_email_domains: {
        Row: {
          created_at: string
          domain: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain: string
          reason?: string
        }
        Update: {
          created_at?: string
          domain?: string
          reason?: string
        }
        Relationships: []
      }
      blog_campaign_sends: {
        Row: {
          campaign_id: string
          created_at: string
          email: string
          error_message: string | null
          id: string
          is_test: boolean
          resend_message_id: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          email: string
          error_message?: string | null
          id?: string
          is_test?: boolean
          resend_message_id?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          campaign_id?: string
          created_at?: string
          email?: string
          error_message?: string | null
          id?: string
          is_test?: boolean
          resend_message_id?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      blog_share_clicks: {
        Row: {
          article_slug: string
          campaign: string | null
          created_at: string
          cta_label: string | null
          destination_url: string | null
          id: string
          referrer: string | null
          source: string
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          article_slug: string
          campaign?: string | null
          created_at?: string
          cta_label?: string | null
          destination_url?: string | null
          id?: string
          referrer?: string | null
          source: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          article_slug?: string
          campaign?: string | null
          created_at?: string
          cta_label?: string | null
          destination_url?: string | null
          id?: string
          referrer?: string | null
          source?: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      blog_subscribers: {
        Row: {
          confirmed: boolean
          created_at: string
          email: string
          id: string
          name: string | null
          source: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          confirmed?: boolean
          created_at?: string
          email: string
          id?: string
          name?: string | null
          source?: string | null
          user_agent?: string | null
        }
        Update: {
          confirmed?: boolean
          created_at?: string
          email?: string
          id?: string
          name?: string | null
          source?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      booking_approval_watches: {
        Row: {
          admin_notified_at: string | null
          admin_user_id: string
          booking_id: string
          closed_at: string | null
          created_at: string
          host_reminded_at: string | null
          id: string
          last_result: string | null
          remind_host_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notified_at?: string | null
          admin_user_id: string
          booking_id: string
          closed_at?: string | null
          created_at?: string
          host_reminded_at?: string | null
          id?: string
          last_result?: string | null
          remind_host_at?: string | null
          updated_at?: string
        }
        Update: {
          admin_notified_at?: string | null
          admin_user_id?: string
          booking_id?: string
          closed_at?: string | null
          created_at?: string
          host_reminded_at?: string | null
          id?: string
          last_result?: string | null
          remind_host_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_approval_watches_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_documents: {
        Row: {
          booking_id: string
          document_type: Database["public"]["Enums"]["document_type"]
          file_name: string
          file_url: string
          id: string
          rejection_reason: string | null
          requirement_id: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["document_status"]
          uploaded_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          document_type: Database["public"]["Enums"]["document_type"]
          file_name: string
          file_url: string
          id?: string
          rejection_reason?: string | null
          requirement_id?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["document_status"]
          uploaded_at?: string
        }
        Update: {
          booking_id?: string
          document_type?: Database["public"]["Enums"]["document_type"]
          file_name?: string
          file_url?: string
          id?: string
          rejection_reason?: string | null
          requirement_id?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["document_status"]
          uploaded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_documents_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_documents_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "listing_required_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_drafts: {
        Row: {
          abandoned_at: string | null
          completed_at: string | null
          created_at: string
          email: string
          email_24h_sent_at: string | null
          email_2h_sent_at: string | null
          end_date: string | null
          id: string
          listing_id: string
          recovery_token: string
          resume_path: string | null
          start_date: string | null
          total_price: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          abandoned_at?: string | null
          completed_at?: string | null
          created_at?: string
          email: string
          email_24h_sent_at?: string | null
          email_2h_sent_at?: string | null
          end_date?: string | null
          id?: string
          listing_id: string
          recovery_token?: string
          resume_path?: string | null
          start_date?: string | null
          total_price?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          abandoned_at?: string | null
          completed_at?: string | null
          created_at?: string
          email?: string
          email_24h_sent_at?: string | null
          email_2h_sent_at?: string | null
          end_date?: string | null
          id?: string
          listing_id?: string
          recovery_token?: string
          resume_path?: string | null
          start_date?: string | null
          total_price?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      booking_identity_verifications: {
        Row: {
          attempt_count: number
          created_at: string
          id: string
          identity_status: string | null
          last_reason_code: string | null
          plaid_verification_id: string | null
          retry_allowance: number
          reused_from: string | null
          status: string
          template_id: string | null
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          created_at?: string
          id?: string
          identity_status?: string | null
          last_reason_code?: string | null
          plaid_verification_id?: string | null
          retry_allowance?: number
          reused_from?: string | null
          status?: string
          template_id?: string | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          attempt_count?: number
          created_at?: string
          id?: string
          identity_status?: string | null
          last_reason_code?: string | null
          plaid_verification_id?: string | null
          retry_allowance?: number
          reused_from?: string | null
          status?: string
          template_id?: string | null
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      booking_messages: {
        Row: {
          attachment_name: string | null
          attachment_type: string | null
          attachment_url: string | null
          booking_id: string
          created_at: string
          held_for_relay: boolean
          id: string
          message: string
          read_at: string | null
          relay_decline_reason: string | null
          relay_declined_at: string | null
          relayed_at: string | null
          relayed_by: string | null
          relayed_from: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_type?: string | null
          attachment_url?: string | null
          booking_id: string
          created_at?: string
          held_for_relay?: boolean
          id?: string
          message: string
          read_at?: string | null
          relay_decline_reason?: string | null
          relay_declined_at?: string | null
          relayed_at?: string | null
          relayed_by?: string | null
          relayed_from?: string | null
          sender_id: string
        }
        Update: {
          attachment_name?: string | null
          attachment_type?: string | null
          attachment_url?: string | null
          booking_id?: string
          created_at?: string
          held_for_relay?: boolean
          id?: string
          message?: string
          read_at?: string | null
          relay_decline_reason?: string | null
          relay_declined_at?: string | null
          relayed_at?: string | null
          relayed_by?: string | null
          relayed_from?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_messages_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_messages_relayed_from_fkey"
            columns: ["relayed_from"]
            isOneToOne: true
            referencedRelation: "booking_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_requests: {
        Row: {
          access_instructions_snapshot: string | null
          address_snapshot: string | null
          balance_due_at: string | null
          balance_due_cents: number
          booking_end_timestamp: string | null
          business_info: Json | null
          checkout_session_id: string | null
          client_request_key: string | null
          created_at: string
          delivery_address: string | null
          delivery_fee_snapshot: number | null
          delivery_instructions: string | null
          deposit_amount: number | null
          deposit_charge_id: string | null
          deposit_refund_notes: string | null
          deposit_refunded_at: string | null
          deposit_status: string | null
          dispute_opened_at: string | null
          dispute_reason: string | null
          dispute_status: string | null
          document_rejection_reason: string | null
          document_reminder_sent_at: string | null
          document_review_status: string | null
          documents_approved_at: string | null
          documents_approved_by: string | null
          duration_hours: number | null
          end_date: string
          end_time: string | null
          fee_locked_at: string | null
          first_response_at: string | null
          fulfillment_selected: string | null
          hold_expires_at: string | null
          hold_status: string | null
          host_confirmed_at: string | null
          host_fee_rate_pct: number | null
          host_id: string
          host_nudge_sent_at: string | null
          host_platform_fee: number | null
          host_pro_discount: number
          host_response: string | null
          hourly_slots: Json | null
          id: string
          is_hourly_booking: boolean | null
          is_instant_book: boolean | null
          listing_id: string
          message: string | null
          paid_at: string | null
          payment_intent_id: string | null
          payment_lock_record_id: string | null
          payment_provider: Database["public"]["Enums"]["payment_provider"]
          payment_status: string | null
          payment_strategy: string | null
          payout_hold_reason: string | null
          payout_hold_set_by: string | null
          payout_hold_until: string | null
          payout_processed: boolean | null
          payout_processed_at: string | null
          payout_transfer_id: string | null
          pro_fee_applied: boolean
          referral_code: string | null
          renter_snapshot: Json | null
          responded_at: string | null
          shopper_confirmed_at: string | null
          shopper_id: string
          slot_name: string | null
          slot_number: number | null
          start_date: string
          start_time: string | null
          status: Database["public"]["Enums"]["booking_status"]
          tax_amount: number
          tax_exemption_id: string | null
          tax_jurisdiction: string | null
          tax_rate_pct: number | null
          tax_source: string | null
          total_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_instructions_snapshot?: string | null
          address_snapshot?: string | null
          balance_due_at?: string | null
          balance_due_cents?: number
          booking_end_timestamp?: string | null
          business_info?: Json | null
          checkout_session_id?: string | null
          client_request_key?: string | null
          created_at?: string
          delivery_address?: string | null
          delivery_fee_snapshot?: number | null
          delivery_instructions?: string | null
          deposit_amount?: number | null
          deposit_charge_id?: string | null
          deposit_refund_notes?: string | null
          deposit_refunded_at?: string | null
          deposit_status?: string | null
          dispute_opened_at?: string | null
          dispute_reason?: string | null
          dispute_status?: string | null
          document_rejection_reason?: string | null
          document_reminder_sent_at?: string | null
          document_review_status?: string | null
          documents_approved_at?: string | null
          documents_approved_by?: string | null
          duration_hours?: number | null
          end_date: string
          end_time?: string | null
          fee_locked_at?: string | null
          first_response_at?: string | null
          fulfillment_selected?: string | null
          hold_expires_at?: string | null
          hold_status?: string | null
          host_confirmed_at?: string | null
          host_fee_rate_pct?: number | null
          host_id: string
          host_nudge_sent_at?: string | null
          host_platform_fee?: number | null
          host_pro_discount?: number
          host_response?: string | null
          hourly_slots?: Json | null
          id?: string
          is_hourly_booking?: boolean | null
          is_instant_book?: boolean | null
          listing_id: string
          message?: string | null
          paid_at?: string | null
          payment_intent_id?: string | null
          payment_lock_record_id?: string | null
          payment_provider?: Database["public"]["Enums"]["payment_provider"]
          payment_status?: string | null
          payment_strategy?: string | null
          payout_hold_reason?: string | null
          payout_hold_set_by?: string | null
          payout_hold_until?: string | null
          payout_processed?: boolean | null
          payout_processed_at?: string | null
          payout_transfer_id?: string | null
          pro_fee_applied?: boolean
          referral_code?: string | null
          renter_snapshot?: Json | null
          responded_at?: string | null
          shopper_confirmed_at?: string | null
          shopper_id: string
          slot_name?: string | null
          slot_number?: number | null
          start_date: string
          start_time?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          tax_amount?: number
          tax_exemption_id?: string | null
          tax_jurisdiction?: string | null
          tax_rate_pct?: number | null
          tax_source?: string | null
          total_price: number
          updated_at?: string
        }
        Update: {
          access_instructions_snapshot?: string | null
          address_snapshot?: string | null
          balance_due_at?: string | null
          balance_due_cents?: number
          booking_end_timestamp?: string | null
          business_info?: Json | null
          checkout_session_id?: string | null
          client_request_key?: string | null
          created_at?: string
          delivery_address?: string | null
          delivery_fee_snapshot?: number | null
          delivery_instructions?: string | null
          deposit_amount?: number | null
          deposit_charge_id?: string | null
          deposit_refund_notes?: string | null
          deposit_refunded_at?: string | null
          deposit_status?: string | null
          dispute_opened_at?: string | null
          dispute_reason?: string | null
          dispute_status?: string | null
          document_rejection_reason?: string | null
          document_reminder_sent_at?: string | null
          document_review_status?: string | null
          documents_approved_at?: string | null
          documents_approved_by?: string | null
          duration_hours?: number | null
          end_date?: string
          end_time?: string | null
          fee_locked_at?: string | null
          first_response_at?: string | null
          fulfillment_selected?: string | null
          hold_expires_at?: string | null
          hold_status?: string | null
          host_confirmed_at?: string | null
          host_fee_rate_pct?: number | null
          host_id?: string
          host_nudge_sent_at?: string | null
          host_platform_fee?: number | null
          host_pro_discount?: number
          host_response?: string | null
          hourly_slots?: Json | null
          id?: string
          is_hourly_booking?: boolean | null
          is_instant_book?: boolean | null
          listing_id?: string
          message?: string | null
          paid_at?: string | null
          payment_intent_id?: string | null
          payment_lock_record_id?: string | null
          payment_provider?: Database["public"]["Enums"]["payment_provider"]
          payment_status?: string | null
          payment_strategy?: string | null
          payout_hold_reason?: string | null
          payout_hold_set_by?: string | null
          payout_hold_until?: string | null
          payout_processed?: boolean | null
          payout_processed_at?: string | null
          payout_transfer_id?: string | null
          pro_fee_applied?: boolean
          referral_code?: string | null
          renter_snapshot?: Json | null
          responded_at?: string | null
          shopper_confirmed_at?: string | null
          shopper_id?: string
          slot_name?: string | null
          slot_number?: number | null
          start_date?: string
          start_time?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          tax_amount?: number
          tax_exemption_id?: string | null
          tax_jurisdiction?: string | null
          tax_rate_pct?: number | null
          tax_source?: string | null
          total_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_requests_payout_hold_set_by_fkey"
            columns: ["payout_hold_set_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_requests_tax_exemption_id_fkey"
            columns: ["tax_exemption_id"]
            isOneToOne: false
            referencedRelation: "tax_exemptions"
            referencedColumns: ["id"]
          },
        ]
      }
      bs_build_events: {
        Row: {
          actor_id: string | null
          actor_role: string
          body: string | null
          build_id: string
          created_at: string
          data: NonNullable<Json>
          id: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_role: string
          body?: string | null
          build_id: string
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          kind: string
        }
        Update: {
          actor_id?: string | null
          actor_role?: string
          body?: string | null
          build_id?: string
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "bs_build_events_build_id_fkey"
            columns: ["build_id"]
            isOneToOne: false
            referencedRelation: "bs_builds"
            referencedColumns: ["id"]
          },
        ]
      }
      bs_builds: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          delivery_method: string | null
          id: string
          manufacturer_id: string
          model_id: string
          name: string | null
          price_snapshot: NonNullable<Json>
          quote_required: boolean
          region_id: string
          status: string
          submitted_at: string | null
          subtotal_cents: number | null
          updated_at: string
          user_id: string
          zip: string
        }
        ComputedFields: never
        Insert: {
          config: NonNullable<Json>
          created_at?: string
          delivery_method?: string | null
          id?: string
          manufacturer_id: string
          model_id: string
          name?: string | null
          price_snapshot: NonNullable<Json>
          quote_required?: boolean
          region_id: string
          status?: string
          submitted_at?: string | null
          subtotal_cents?: number | null
          updated_at?: string
          user_id: string
          zip: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          delivery_method?: string | null
          id?: string
          manufacturer_id?: string
          model_id?: string
          name?: string | null
          price_snapshot?: NonNullable<Json>
          quote_required?: boolean
          region_id?: string
          status?: string
          submitted_at?: string | null
          subtotal_cents?: number | null
          updated_at?: string
          user_id?: string
          zip?: string
        }
        Relationships: [
          {
            foreignKeyName: "bs_builds_manufacturer_id_fkey"
            columns: ["manufacturer_id"]
            isOneToOne: false
            referencedRelation: "bs_manufacturers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bs_builds_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "bs_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bs_builds_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "bs_regions"
            referencedColumns: ["id"]
          },
        ]
      }
      bs_catalog_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: number
          manufacturer_id: string
          record_id: string
          snapshot: NonNullable<Json>
          table_name: string
          version: number
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: number
          manufacturer_id: string
          record_id: string
          snapshot: NonNullable<Json>
          table_name: string
          version: number
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: number
          manufacturer_id?: string
          record_id?: string
          snapshot?: NonNullable<Json>
          table_name?: string
          version?: number
        }
        Relationships: []
      }
      bs_coverage_requests: {
        Row: {
          created_at: string
          email: string
          id: string
          user_id: string | null
          zip: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          user_id?: string | null
          zip: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          user_id?: string | null
          zip?: string
        }
        Relationships: []
      }
      bs_delivery_rates: {
        Row: {
          active: boolean
          fee_cents: number | null
          id: string
          manufacturer_id: string
          method: string
          notes: string | null
          region_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          fee_cents?: number | null
          id?: string
          manufacturer_id: string
          method: string
          notes?: string | null
          region_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          fee_cents?: number | null
          id?: string
          manufacturer_id?: string
          method?: string
          notes?: string | null
          region_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bs_delivery_rates_manufacturer_id_fkey"
            columns: ["manufacturer_id"]
            isOneToOne: false
            referencedRelation: "bs_manufacturers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bs_delivery_rates_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "bs_regions"
            referencedColumns: ["id"]
          },
        ]
      }
      bs_equipment: {
        Row: {
          allowed_walls: string[]
          category: string
          color_hex: string | null
          compatible_model_ids: string[]
          created_at: string
          depth_in: number
          description: string | null
          glb_path: string | null
          height_in: number
          id: string
          install_notes: string | null
          manufacturer_id: string
          name: string
          needs: string[]
          photos: string[]
          power: string | null
          price_cents: number | null
          sku: string
          status: string
          supplier: string | null
          updated_at: string
          version: number
          weight_lb: number | null
          width_in: number
        }
        ComputedFields: never
        Insert: {
          allowed_walls?: string[]
          category?: string
          color_hex?: string | null
          compatible_model_ids?: string[]
          created_at?: string
          depth_in: number
          description?: string | null
          glb_path?: string | null
          height_in: number
          id?: string
          install_notes?: string | null
          manufacturer_id: string
          name: string
          needs?: string[]
          photos?: string[]
          power?: string | null
          price_cents?: number | null
          sku: string
          status?: string
          supplier?: string | null
          updated_at?: string
          version?: number
          weight_lb?: number | null
          width_in: number
        }
        Update: {
          allowed_walls?: string[]
          category?: string
          color_hex?: string | null
          compatible_model_ids?: string[]
          created_at?: string
          depth_in?: number
          description?: string | null
          glb_path?: string | null
          height_in?: number
          id?: string
          install_notes?: string | null
          manufacturer_id?: string
          name?: string
          needs?: string[]
          photos?: string[]
          power?: string | null
          price_cents?: number | null
          sku?: string
          status?: string
          supplier?: string | null
          updated_at?: string
          version?: number
          weight_lb?: number | null
          width_in?: number
        }
        Relationships: [
          {
            foreignKeyName: "bs_equipment_manufacturer_id_fkey"
            columns: ["manufacturer_id"]
            isOneToOne: false
            referencedRelation: "bs_manufacturers"
            referencedColumns: ["id"]
          },
        ]
      }
      bs_manufacturer_members: {
        Row: {
          created_at: string
          manufacturer_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          manufacturer_id: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          manufacturer_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bs_manufacturer_members_manufacturer_id_fkey"
            columns: ["manufacturer_id"]
            isOneToOne: false
            referencedRelation: "bs_manufacturers"
            referencedColumns: ["id"]
          },
        ]
      }
      bs_manufacturers: {
        Row: {
          contact_email: string | null
          created_at: string
          id: string
          integration_mode: string
          is_demo: boolean
          name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          created_at?: string
          id?: string
          integration_mode?: string
          is_demo?: boolean
          name: string
          status?: string
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          id?: string
          integration_mode?: string
          is_demo?: boolean
          name?: string
          status?: string
        }
        Relationships: []
      }
      bs_models: {
        Row: {
          base_price_cents: number | null
          created_at: string
          door_from_in: number | null
          door_to_in: number | null
          ext_height_in: number | null
          ext_length_in: number | null
          ext_width_in: number | null
          glb_path: string | null
          gvwr_lb: number | null
          id: string
          int_height_in: number
          int_length_in: number
          int_width_in: number
          lead_time_weeks: number | null
          manufacturer_id: string
          name: string
          photos: string[]
          sku: string
          standard_features: string[]
          status: string
          updated_at: string
          vehicle_type: string
          version: number
          window_from_in: number | null
          window_to_in: number | null
        }
        ComputedFields: never
        Insert: {
          base_price_cents?: number | null
          created_at?: string
          door_from_in?: number | null
          door_to_in?: number | null
          ext_height_in?: number | null
          ext_length_in?: number | null
          ext_width_in?: number | null
          glb_path?: string | null
          gvwr_lb?: number | null
          id?: string
          int_height_in: number
          int_length_in: number
          int_width_in: number
          lead_time_weeks?: number | null
          manufacturer_id: string
          name: string
          photos?: string[]
          sku: string
          standard_features?: string[]
          status?: string
          updated_at?: string
          vehicle_type?: string
          version?: number
          window_from_in?: number | null
          window_to_in?: number | null
        }
        Update: {
          base_price_cents?: number | null
          created_at?: string
          door_from_in?: number | null
          door_to_in?: number | null
          ext_height_in?: number | null
          ext_length_in?: number | null
          ext_width_in?: number | null
          glb_path?: string | null
          gvwr_lb?: number | null
          id?: string
          int_height_in?: number
          int_length_in?: number
          int_width_in?: number
          lead_time_weeks?: number | null
          manufacturer_id?: string
          name?: string
          photos?: string[]
          sku?: string
          standard_features?: string[]
          status?: string
          updated_at?: string
          vehicle_type?: string
          version?: number
          window_from_in?: number | null
          window_to_in?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bs_models_manufacturer_id_fkey"
            columns: ["manufacturer_id"]
            isOneToOne: false
            referencedRelation: "bs_manufacturers"
            referencedColumns: ["id"]
          },
        ]
      }
      bs_quotes: {
        Row: {
          build_id: string
          change_reason: string | null
          created_at: string
          created_by: string | null
          delivery_terms: string | null
          expires_at: string
          id: string
          lead_time_weeks: number | null
          lines: NonNullable<Json>
          manufacturer_name: string
          preliminary_subtotal_cents: number | null
          responded_at: string | null
          status: string
          total_cents: number
          version: number
        }
        ComputedFields: never
        Insert: {
          build_id: string
          change_reason?: string | null
          created_at?: string
          created_by?: string | null
          delivery_terms?: string | null
          expires_at: string
          id?: string
          lead_time_weeks?: number | null
          lines: NonNullable<Json>
          manufacturer_name: string
          preliminary_subtotal_cents?: number | null
          responded_at?: string | null
          status?: string
          total_cents: number
          version: number
        }
        Update: {
          build_id?: string
          change_reason?: string | null
          created_at?: string
          created_by?: string | null
          delivery_terms?: string | null
          expires_at?: string
          id?: string
          lead_time_weeks?: number | null
          lines?: NonNullable<Json>
          manufacturer_name?: string
          preliminary_subtotal_cents?: number | null
          responded_at?: string | null
          status?: string
          total_cents?: number
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "bs_quotes_build_id_fkey"
            columns: ["build_id"]
            isOneToOne: false
            referencedRelation: "bs_builds"
            referencedColumns: ["id"]
          },
        ]
      }
      bs_region_assignments: {
        Row: {
          assigned_by: string | null
          ended_at: string | null
          id: string
          manufacturer_id: string
          region_id: string
          started_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          ended_at?: string | null
          id?: string
          manufacturer_id: string
          region_id: string
          started_at?: string
        }
        Update: {
          assigned_by?: string | null
          ended_at?: string | null
          id?: string
          manufacturer_id?: string
          region_id?: string
          started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bs_region_assignments_manufacturer_id_fkey"
            columns: ["manufacturer_id"]
            isOneToOne: false
            referencedRelation: "bs_manufacturers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bs_region_assignments_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "bs_regions"
            referencedColumns: ["id"]
          },
        ]
      }
      bs_region_zip3: {
        Row: {
          region_id: string
          zip3: string
        }
        ComputedFields: never
        Insert: {
          region_id: string
          zip3: string
        }
        Update: {
          region_id?: string
          zip3?: string
        }
        Relationships: [
          {
            foreignKeyName: "bs_region_zip3_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "bs_regions"
            referencedColumns: ["id"]
          },
        ]
      }
      bs_regions: {
        Row: {
          created_at: string
          id: string
          name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          status?: string
        }
        Relationships: []
      }
      buyer_service_requests: {
        Row: {
          admin_notes: string | null
          buyer_id: string
          cancelled_at: string | null
          created_at: string
          deliverable: NonNullable<Json>
          fulfilled_at: string | null
          id: string
          intake: NonNullable<Json>
          listing_id: string | null
          product_key: string
          purchase_id: string | null
          refunded_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          buyer_id: string
          cancelled_at?: string | null
          created_at?: string
          deliverable?: NonNullable<Json>
          fulfilled_at?: string | null
          id?: string
          intake?: NonNullable<Json>
          listing_id?: string | null
          product_key: string
          purchase_id?: string | null
          refunded_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          buyer_id?: string
          cancelled_at?: string | null
          created_at?: string
          deliverable?: NonNullable<Json>
          fulfilled_at?: string | null
          id?: string
          intake?: NonNullable<Json>
          listing_id?: string | null
          product_key?: string
          purchase_id?: string | null
          refunded_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_service_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_service_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_service_requests_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_pending_reconciliation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_service_requests_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      buyermatch_audit: {
        Row: {
          action: string
          actor_id: string | null
          campaign_id: string | null
          id: string
          occurred_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          campaign_id?: string | null
          id?: string
          occurred_at?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          campaign_id?: string | null
          id?: string
          occurred_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyermatch_audit_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "buyermatch_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      buyermatch_campaigns: {
        Row: {
          activated_at: string | null
          buyer_criteria: string
          created_at: string
          geography: string
          id: string
          listing_id: string
          listing_snapshot: NonNullable<Json>
          notifications_enabled: boolean
          seller_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          buyer_criteria?: string
          created_at?: string
          geography?: string
          id?: string
          listing_id: string
          listing_snapshot: NonNullable<Json>
          notifications_enabled?: boolean
          seller_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          buyer_criteria?: string
          created_at?: string
          geography?: string
          id?: string
          listing_id?: string
          listing_snapshot?: NonNullable<Json>
          notifications_enabled?: boolean
          seller_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyermatch_campaigns_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyermatch_campaigns_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyermatch_campaigns_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      buyermatch_events: {
        Row: {
          campaign_id: string
          event_key: string
          event_type: string
          evidence_reference: string
          feedback: string | null
          id: string
          listing_id: string
          next_step: string
          occurred_at: string
          outcome: string
          recorded_by: string
          source: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          event_key: string
          event_type: string
          evidence_reference: string
          feedback?: string | null
          id?: string
          listing_id: string
          next_step?: string
          occurred_at: string
          outcome?: string
          recorded_by: string
          source: string
          verification_status: string
        }
        Update: {
          campaign_id?: string
          event_key?: string
          event_type?: string
          evidence_reference?: string
          feedback?: string | null
          id?: string
          listing_id?: string
          next_step?: string
          occurred_at?: string
          outcome?: string
          recorded_by?: string
          source?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyermatch_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "buyermatch_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyermatch_events_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyermatch_events_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyermatch_events_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      buyermatch_imports: {
        Row: {
          batch_key: string
          campaign_id: string
          id: string
          records: NonNullable<Json>
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
          submitted_by: string
        }
        ComputedFields: never
        Insert: {
          batch_key: string
          campaign_id: string
          id?: string
          records: NonNullable<Json>
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          submitted_by: string
        }
        Update: {
          batch_key?: string
          campaign_id?: string
          id?: string
          records?: NonNullable<Json>
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          submitted_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyermatch_imports_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "buyermatch_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      buyermatch_links: {
        Row: {
          approval_event_id: string
          campaign_id: string
          created_at: string
          id: string
          listing_id: string
          source: string
          token: string
        }
        ComputedFields: never
        Insert: {
          approval_event_id: string
          campaign_id: string
          created_at?: string
          id?: string
          listing_id: string
          source: string
          token?: string
        }
        Update: {
          approval_event_id?: string
          campaign_id?: string
          created_at?: string
          id?: string
          listing_id?: string
          source?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyermatch_links_approval_event_id_fkey"
            columns: ["approval_event_id"]
            isOneToOne: true
            referencedRelation: "buyermatch_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyermatch_links_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "buyermatch_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyermatch_links_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyermatch_links_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      buyermatch_progress_updates: {
        Row: {
          campaign_id: string
          created_at: string
          evidence_reference: string
          id: string
          monitoring_report: Json | null
          next_update_at: string | null
          recorded_by: string
          report: Json | null
          steps: NonNullable<Json>
          update_key: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          evidence_reference: string
          id?: string
          monitoring_report?: Json | null
          next_update_at?: string | null
          recorded_by: string
          report?: Json | null
          steps: NonNullable<Json>
          update_key: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          evidence_reference?: string
          id?: string
          monitoring_report?: Json | null
          next_update_at?: string | null
          recorded_by?: string
          report?: Json | null
          steps?: NonNullable<Json>
          update_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyermatch_progress_updates_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "buyermatch_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      buyermatch_prospects: {
        Row: {
          campaign_id: string
          prospect_id: string
          record: NonNullable<Json>
          source_import_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          prospect_id: string
          record: NonNullable<Json>
          source_import_id: string
        }
        Update: {
          campaign_id?: string
          prospect_id?: string
          record?: NonNullable<Json>
          source_import_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyermatch_prospects_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "buyermatch_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyermatch_prospects_source_import_id_fkey"
            columns: ["source_import_id"]
            isOneToOne: false
            referencedRelation: "buyermatch_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      buyermatch_reports: {
        Row: {
          campaign_id: string
          id: string
          metrics: NonNullable<Json>
          published_at: string
          source_import_id: string | null
          summary: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          id?: string
          metrics?: NonNullable<Json>
          published_at?: string
          source_import_id?: string | null
          summary: string
        }
        Update: {
          campaign_id?: string
          id?: string
          metrics?: NonNullable<Json>
          published_at?: string
          source_import_id?: string | null
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyermatch_reports_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "buyermatch_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyermatch_reports_source_import_id_fkey"
            columns: ["source_import_id"]
            isOneToOne: true
            referencedRelation: "buyermatch_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      buyermatch_settings: {
        Row: {
          fulfillment_enabled: boolean
          id: boolean
          max_campaigns: number
          submissions_enabled: boolean
          workflow_reference: string | null
        }
        ComputedFields: never
        Insert: {
          fulfillment_enabled?: boolean
          id?: boolean
          max_campaigns?: number
          submissions_enabled?: boolean
          workflow_reference?: string | null
        }
        Update: {
          fulfillment_enabled?: boolean
          id?: boolean
          max_campaigns?: number
          submissions_enabled?: boolean
          workflow_reference?: string | null
        }
        Relationships: []
      }
      buyermatch_visits: {
        Row: {
          id: string
          link_id: string
          referrer_host: string | null
          visit_day: string
          visited_at: string
          visitor_session: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          link_id: string
          referrer_host?: string | null
          visit_day?: string
          visited_at?: string
          visitor_session: string
        }
        Update: {
          id?: string
          link_id?: string
          referrer_host?: string | null
          visit_day?: string
          visited_at?: string
          visitor_session?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyermatch_visits_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "buyermatch_links"
            referencedColumns: ["id"]
          },
        ]
      }
      callback_dialer_calls: {
        Row: {
          admin_user_id: string
          caller_id: string
          created_at: string
          duration_seconds: number | null
          expires_at: string
          id: string
          status: string
          to_number: string
          twilio_call_sid: string | null
          updated_at: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_user_id: string
          caller_id?: string
          created_at?: string
          duration_seconds?: number | null
          expires_at: string
          id?: string
          status?: string
          to_number: string
          twilio_call_sid?: string | null
          updated_at?: string
          used_at?: string | null
        }
        Update: {
          admin_user_id?: string
          caller_id?: string
          created_at?: string
          duration_seconds?: number | null
          expires_at?: string
          id?: string
          status?: string
          to_number?: string
          twilio_call_sid?: string | null
          updated_at?: string
          used_at?: string | null
        }
        Relationships: []
      }
      commerce_events: {
        Row: {
          actor_id: string | null
          created_at: string
          email_attempts: number
          email_last_error: string | null
          email_lease_token: string | null
          email_lease_until: string | null
          email_next_attempt_at: string
          email_sent_at: string | null
          event_key: string
          event_type: string
          id: string
          link: string
          message: string
          recipient_id: string
          sale_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          email_attempts?: number
          email_last_error?: string | null
          email_lease_token?: string | null
          email_lease_until?: string | null
          email_next_attempt_at?: string
          email_sent_at?: string | null
          event_key: string
          event_type: string
          id?: string
          link: string
          message: string
          recipient_id: string
          sale_id: string
          title: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          email_attempts?: number
          email_last_error?: string | null
          email_lease_token?: string | null
          email_lease_until?: string | null
          email_next_attempt_at?: string
          email_sent_at?: string | null
          event_key?: string
          event_type?: string
          id?: string
          link?: string
          message?: string
          recipient_id?: string
          sale_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "commerce_events_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      commerce_rollout: {
        Row: {
          enabled_at: string | null
          id: boolean
          legal_review_reference: string | null
          live_validation_reference: string | null
          payment_environment: string
          payments_enabled: boolean
          requests_enabled: boolean
          sandbox_validation_reference: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          enabled_at?: string | null
          id?: boolean
          legal_review_reference?: string | null
          live_validation_reference?: string | null
          payment_environment?: string
          payments_enabled?: boolean
          requests_enabled?: boolean
          sandbox_validation_reference?: string | null
          updated_at?: string
        }
        Update: {
          enabled_at?: string | null
          id?: boolean
          legal_review_reference?: string | null
          live_validation_reference?: string | null
          payment_environment?: string
          payments_enabled?: boolean
          requests_enabled?: boolean
          sandbox_validation_reference?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      commerce_tax_reviews: {
        Row: {
          evidence_reference: string
          exemption_reference: string | null
          item_classification: string
          jurisdiction: string
          request_id: string
          responsible_party: string
          reviewed_at: string
          reviewed_by: string
          revision: number
          tax_cents: number
        }
        ComputedFields: never
        Insert: {
          evidence_reference: string
          exemption_reference?: string | null
          item_classification: string
          jurisdiction: string
          request_id: string
          responsible_party: string
          reviewed_at?: string
          reviewed_by: string
          revision: number
          tax_cents: number
        }
        Update: {
          evidence_reference?: string
          exemption_reference?: string | null
          item_classification?: string
          jurisdiction?: string
          request_id?: string
          responsible_party?: string
          reviewed_at?: string
          reviewed_by?: string
          revision?: number
          tax_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "commerce_tax_reviews_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "sale_purchase_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      concierge_events: {
        Row: {
          created_at: string
          entity_id: string | null
          event_type: string
          id: string
          payload: Json | null
          processed_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          processed_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          processed_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      concierge_messages: {
        Row: {
          actions: Json | null
          content: string
          created_at: string
          id: string
          metadata: Json | null
          read_at: string | null
          sender_role: string
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actions?: Json | null
          content: string
          created_at?: string
          id?: string
          metadata?: Json | null
          read_at?: string | null
          sender_role: string
          thread_id: string
          user_id: string
        }
        Update: {
          actions?: Json | null
          content?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          read_at?: string | null
          sender_role?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "concierge_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "concierge_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      concierge_threads: {
        Row: {
          context: Json | null
          created_at: string
          id: string
          last_message_at: string | null
          priority: string
          status: string
          topic: string
          unread_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          context?: Json | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          priority?: string
          status?: string
          topic: string
          unread_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          context?: Json | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          priority?: string
          status?: string
          topic?: string
          unread_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      contest_entries: {
        Row: {
          created_at: string
          facebook_post_url: string
          id: string
          listing_id: string
          notes: string | null
          promotion_id: string
          status: string
          submitted_at: string
          updated_at: string
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          facebook_post_url: string
          id?: string
          listing_id: string
          notes?: string | null
          promotion_id: string
          status?: string
          submitted_at?: string
          updated_at?: string
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          facebook_post_url?: string
          id?: string
          listing_id?: string
          notes?: string | null
          promotion_id?: string
          status?: string
          submitted_at?: string
          updated_at?: string
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contest_entries_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contest_entries_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contest_entries_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      contest_winners: {
        Row: {
          created_at: string
          entry_id: string
          id: string
          payout_completed_at: string | null
          payout_initiated_at: string | null
          payout_status: string
          promotion_id: string
          selected_at: string
          stripe_transfer_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_id: string
          id?: string
          payout_completed_at?: string | null
          payout_initiated_at?: string | null
          payout_status?: string
          promotion_id: string
          selected_at?: string
          stripe_transfer_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          entry_id?: string
          id?: string
          payout_completed_at?: string | null
          payout_initiated_at?: string | null
          payout_status?: string
          promotion_id?: string
          selected_at?: string
          stripe_transfer_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contest_winners_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "contest_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contest_winners_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_messages: {
        Row: {
          attachment_name: string | null
          attachment_size: number | null
          attachment_type: string | null
          attachment_url: string | null
          conversation_id: string
          created_at: string
          held_for_relay: boolean
          id: string
          message: string
          pii_blocked: boolean | null
          read_at: string | null
          relay_decline_reason: string | null
          relay_declined_at: string | null
          relayed_at: string | null
          relayed_by: string | null
          relayed_from: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_size?: number | null
          attachment_type?: string | null
          attachment_url?: string | null
          conversation_id: string
          created_at?: string
          held_for_relay?: boolean
          id?: string
          message: string
          pii_blocked?: boolean | null
          read_at?: string | null
          relay_decline_reason?: string | null
          relay_declined_at?: string | null
          relayed_at?: string | null
          relayed_by?: string | null
          relayed_from?: string | null
          sender_id: string
        }
        Update: {
          attachment_name?: string | null
          attachment_size?: number | null
          attachment_type?: string | null
          attachment_url?: string | null
          conversation_id?: string
          created_at?: string
          held_for_relay?: boolean
          id?: string
          message?: string
          pii_blocked?: boolean | null
          read_at?: string | null
          relay_decline_reason?: string | null
          relay_declined_at?: string | null
          relayed_at?: string | null
          relayed_by?: string | null
          relayed_from?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_messages_relayed_from_fkey"
            columns: ["relayed_from"]
            isOneToOne: true
            referencedRelation: "conversation_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_video_calls: {
        Row: {
          accepted_at: string | null
          callee_id: string
          callee_joined_at: string | null
          caller_id: string
          caller_joined_at: string | null
          conversation_id: string
          created_at: string
          end_reason: string | null
          ended_at: string | null
          ended_by: string | null
          expires_at: string
          id: string
          provider: string
          ringing_expires_at: string
          room_name: string
          room_url: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          callee_id: string
          callee_joined_at?: string | null
          caller_id: string
          caller_joined_at?: string | null
          conversation_id: string
          created_at?: string
          end_reason?: string | null
          ended_at?: string | null
          ended_by?: string | null
          expires_at: string
          id?: string
          provider?: string
          ringing_expires_at: string
          room_name: string
          room_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          callee_id?: string
          callee_joined_at?: string | null
          caller_id?: string
          caller_joined_at?: string | null
          conversation_id?: string
          created_at?: string
          end_reason?: string | null
          ended_at?: string | null
          ended_by?: string | null
          expires_at?: string
          id?: string
          provider?: string
          ringing_expires_at?: string
          room_name?: string
          room_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_video_calls_callee_id_fkey"
            columns: ["callee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_video_calls_caller_id_fkey"
            columns: ["caller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_video_calls_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_video_calls_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          host_id: string
          id: string
          last_message_at: string | null
          listing_id: string | null
          shopper_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          host_id: string
          id?: string
          last_message_at?: string | null
          listing_id?: string | null
          shopper_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          host_id?: string
          id?: string
          last_message_at?: string | null
          listing_id?: string | null
          shopper_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_shopper_id_fkey"
            columns: ["shopper_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_webhook_config: {
        Row: {
          created_at: string
          id: string
          last_error: string | null
          last_verified_at: string | null
          provider: string
          state: string
          subscribed_events: string[]
          updated_at: string
          webhook_url: string | null
          webhook_uuid: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_error?: string | null
          last_verified_at?: string | null
          provider?: string
          state?: string
          subscribed_events?: string[]
          updated_at?: string
          webhook_url?: string | null
          webhook_uuid?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          last_error?: string | null
          last_verified_at?: string | null
          provider?: string
          state?: string
          subscribed_events?: string[]
          updated_at?: string
          webhook_url?: string | null
          webhook_uuid?: string | null
        }
        Relationships: []
      }
      daily_webhook_events: {
        Row: {
          created_at: string
          dedupe_key: string
          event_ts: string | null
          event_type: string
          id: string
          payload: NonNullable<Json>
          process_error: string | null
          processed_at: string | null
          provider_event_id: string | null
          room_name: string | null
          session_id: string | null
          walkthrough_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dedupe_key: string
          event_ts?: string | null
          event_type: string
          id?: string
          payload?: NonNullable<Json>
          process_error?: string | null
          processed_at?: string | null
          provider_event_id?: string | null
          room_name?: string | null
          session_id?: string | null
          walkthrough_id?: string | null
        }
        Update: {
          created_at?: string
          dedupe_key?: string
          event_ts?: string | null
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          process_error?: string | null
          processed_at?: string | null
          provider_event_id?: string | null
          room_name?: string | null
          session_id?: string | null
          walkthrough_id?: string | null
        }
        Relationships: []
      }
      discount_code_redemptions: {
        Row: {
          code_id: string
          id: string
          purchase_id: string
          redeemed_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          code_id: string
          id?: string
          purchase_id: string
          redeemed_at?: string
          user_id?: string | null
        }
        Update: {
          code_id?: string
          id?: string
          purchase_id?: string
          redeemed_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discount_code_redemptions_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_code_redemptions_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_pending_reconciliation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_code_redemptions_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_codes: {
        Row: {
          active: boolean
          amount_off_cents: number | null
          applicable_categories: Database["public"]["Enums"]["monetization_product_category"][]
          applicable_product_ids: string[]
          code: string
          created_at: string
          description: string | null
          ends_at: string | null
          id: string
          max_uses: number | null
          percent_off: number | null
          starts_at: string | null
          updated_at: string
          uses: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          amount_off_cents?: number | null
          applicable_categories?: Database["public"]["Enums"]["monetization_product_category"][]
          applicable_product_ids?: string[]
          code: string
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          max_uses?: number | null
          percent_off?: number | null
          starts_at?: string | null
          updated_at?: string
          uses?: number
        }
        Update: {
          active?: boolean
          amount_off_cents?: number | null
          applicable_categories?: Database["public"]["Enums"]["monetization_product_category"][]
          applicable_product_ids?: string[]
          code?: string
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          max_uses?: number | null
          percent_off?: number | null
          starts_at?: string | null
          updated_at?: string
          uses?: number
        }
        Relationships: []
      }
      dispute_case_events: {
        Row: {
          actor_id: string | null
          actor_role: string | null
          case_id: string
          created_at: string
          event_type: string
          from_state: string | null
          id: string
          metadata: NonNullable<Json>
          reason: string | null
          seller_payable_id: string | null
          to_state: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_role?: string | null
          case_id: string
          created_at?: string
          event_type: string
          from_state?: string | null
          id?: string
          metadata?: NonNullable<Json>
          reason?: string | null
          seller_payable_id?: string | null
          to_state?: string | null
        }
        Update: {
          actor_id?: string | null
          actor_role?: string | null
          case_id?: string
          created_at?: string
          event_type?: string
          from_state?: string | null
          id?: string
          metadata?: NonNullable<Json>
          reason?: string | null
          seller_payable_id?: string | null
          to_state?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dispute_case_events_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "dispute_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispute_case_events_seller_payable_id_fkey"
            columns: ["seller_payable_id"]
            isOneToOne: false
            referencedRelation: "seller_payables"
            referencedColumns: ["id"]
          },
        ]
      }
      dispute_case_messages: {
        Row: {
          attachments: NonNullable<Json>
          author_id: string | null
          author_role: string
          body: string
          case_id: string
          created_at: string
          id: string
          visible_to_parties: boolean
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          author_id?: string | null
          author_role: string
          body: string
          case_id: string
          created_at?: string
          id?: string
          visible_to_parties?: boolean
        }
        Update: {
          attachments?: NonNullable<Json>
          author_id?: string | null
          author_role?: string
          body?: string
          case_id?: string
          created_at?: string
          id?: string
          visible_to_parties?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "dispute_case_messages_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "dispute_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      dispute_cases: {
        Row: {
          amount_held_cents: number
          booking_request_id: string | null
          buyer_id: string
          case_number: string
          created_at: string
          currency: string
          description: string
          disbursement_frozen: boolean
          evidence_links: NonNullable<Json>
          id: string
          issue_type: string
          last_activity_at: string
          listing_id: string | null
          listing_snapshot: Json | null
          opened_by: string | null
          opened_by_role: string
          outcome: string | null
          payment_record_id: string | null
          paypal_dispute_id: string | null
          paypal_dispute_outcome: string | null
          paypal_dispute_reason: string | null
          paypal_dispute_status: string | null
          paypal_dispute_updated_at: string | null
          resolution_reason: string | null
          resolved_at: string | null
          resolved_by: string | null
          response_deadline_at: string | null
          sale_transaction_id: string | null
          seller_id: string
          seller_payable_id: string | null
          sla_due_at: string | null
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_held_cents?: number
          booking_request_id?: string | null
          buyer_id: string
          case_number: string
          created_at?: string
          currency?: string
          description: string
          disbursement_frozen?: boolean
          evidence_links?: NonNullable<Json>
          id?: string
          issue_type: string
          last_activity_at?: string
          listing_id?: string | null
          listing_snapshot?: Json | null
          opened_by?: string | null
          opened_by_role: string
          outcome?: string | null
          payment_record_id?: string | null
          paypal_dispute_id?: string | null
          paypal_dispute_outcome?: string | null
          paypal_dispute_reason?: string | null
          paypal_dispute_status?: string | null
          paypal_dispute_updated_at?: string | null
          resolution_reason?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          response_deadline_at?: string | null
          sale_transaction_id?: string | null
          seller_id: string
          seller_payable_id?: string | null
          sla_due_at?: string | null
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_held_cents?: number
          booking_request_id?: string | null
          buyer_id?: string
          case_number?: string
          created_at?: string
          currency?: string
          description?: string
          disbursement_frozen?: boolean
          evidence_links?: NonNullable<Json>
          id?: string
          issue_type?: string
          last_activity_at?: string
          listing_id?: string | null
          listing_snapshot?: Json | null
          opened_by?: string | null
          opened_by_role?: string
          outcome?: string | null
          payment_record_id?: string | null
          paypal_dispute_id?: string | null
          paypal_dispute_outcome?: string | null
          paypal_dispute_reason?: string | null
          paypal_dispute_status?: string | null
          paypal_dispute_updated_at?: string | null
          resolution_reason?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          response_deadline_at?: string | null
          sale_transaction_id?: string | null
          seller_id?: string
          seller_payable_id?: string | null
          sla_due_at?: string | null
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dispute_cases_booking_request_id_fkey"
            columns: ["booking_request_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispute_cases_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispute_cases_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispute_cases_payment_record_id_fkey"
            columns: ["payment_record_id"]
            isOneToOne: false
            referencedRelation: "payment_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispute_cases_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispute_cases_seller_payable_id_fkey"
            columns: ["seller_payable_id"]
            isOneToOne: false
            referencedRelation: "seller_payables"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          agreement_version: string | null
          booking_id: string | null
          completed_at: string | null
          created_at: string
          document_type: string
          host_signed_at: string | null
          id: string
          listing_id: string | null
          metadata: NonNullable<Json>
          partially_signed_at: string | null
          renter_signed_at: string | null
          requirements_snapshot: NonNullable<Json>
          sent_at: string | null
          signed_pdf_path: string | null
          signers: NonNullable<Json>
          signnow_document_id: string | null
          signnow_template_id: string | null
          snapshot: NonNullable<Json>
          status: string
          superseded_by_document_id: string | null
          supersedes_document_id: string | null
          template_version: string | null
          terms_id: string | null
          transaction_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agreement_version?: string | null
          booking_id?: string | null
          completed_at?: string | null
          created_at?: string
          document_type: string
          host_signed_at?: string | null
          id?: string
          listing_id?: string | null
          metadata?: NonNullable<Json>
          partially_signed_at?: string | null
          renter_signed_at?: string | null
          requirements_snapshot?: NonNullable<Json>
          sent_at?: string | null
          signed_pdf_path?: string | null
          signers?: NonNullable<Json>
          signnow_document_id?: string | null
          signnow_template_id?: string | null
          snapshot?: NonNullable<Json>
          status?: string
          superseded_by_document_id?: string | null
          supersedes_document_id?: string | null
          template_version?: string | null
          terms_id?: string | null
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          agreement_version?: string | null
          booking_id?: string | null
          completed_at?: string | null
          created_at?: string
          document_type?: string
          host_signed_at?: string | null
          id?: string
          listing_id?: string | null
          metadata?: NonNullable<Json>
          partially_signed_at?: string | null
          renter_signed_at?: string | null
          requirements_snapshot?: NonNullable<Json>
          sent_at?: string | null
          signed_pdf_path?: string | null
          signers?: NonNullable<Json>
          signnow_document_id?: string | null
          signnow_template_id?: string | null
          snapshot?: NonNullable<Json>
          status?: string
          superseded_by_document_id?: string | null
          supersedes_document_id?: string | null
          template_version?: string | null
          terms_id?: string | null
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_superseded_by_document_id_fkey"
            columns: ["superseded_by_document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_supersedes_document_id_fkey"
            columns: ["supersedes_document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_terms_id_fkey"
            columns: ["terms_id"]
            isOneToOne: false
            referencedRelation: "transaction_terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      edge_action_idempotency: {
        Row: {
          action: string
          created_at: string
          idempotency_key: string
          response: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          idempotency_key: string
          response: NonNullable<Json>
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          idempotency_key?: string
          response?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      email_events: {
        Row: {
          event_type: Database["public"]["Enums"]["marketing_event_type"]
          id: string
          metadata: NonNullable<Json>
          occurred_at: string
          recipient_email: string | null
          send_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          event_type: Database["public"]["Enums"]["marketing_event_type"]
          id?: string
          metadata?: NonNullable<Json>
          occurred_at?: string
          recipient_email?: string | null
          send_id?: string | null
          user_id?: string | null
        }
        Update: {
          event_type?: Database["public"]["Enums"]["marketing_event_type"]
          id?: string
          metadata?: NonNullable<Json>
          occurred_at?: string
          recipient_email?: string | null
          send_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_events_send_id_fkey"
            columns: ["send_id"]
            isOneToOne: false
            referencedRelation: "email_sends"
            referencedColumns: ["id"]
          },
        ]
      }
      email_feedback: {
        Row: {
          clicked_at: string
          id: string
          rating: Database["public"]["Enums"]["marketing_feedback_rating"]
          recipient_email: string | null
          send_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          clicked_at?: string
          id?: string
          rating: Database["public"]["Enums"]["marketing_feedback_rating"]
          recipient_email?: string | null
          send_id: string
          user_id?: string | null
        }
        Update: {
          clicked_at?: string
          id?: string
          rating?: Database["public"]["Enums"]["marketing_feedback_rating"]
          recipient_email?: string | null
          send_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_feedback_send_id_fkey"
            columns: ["send_id"]
            isOneToOne: false
            referencedRelation: "email_sends"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          idempotency_key: string | null
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          idempotency_key?: string | null
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          idempotency_key?: string | null
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_sends: {
        Row: {
          automation_source: string | null
          composed_payload: NonNullable<Json>
          created_at: string
          created_by: string | null
          featured_rental_id: string | null
          hero_headline: string
          id: string
          issue_number: number
          listings_section_replaced: boolean
          recipient_count: number | null
          referral_rotation: string
          rental_section_replaced: boolean
          resend_broadcast_id: string | null
          sale_listing_ids: string[] | null
          scheduled_for: string | null
          section_label_rental: string | null
          section_label_sale: string | null
          send_day: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["marketing_send_status"]
          subject_line: string
          test_message_id: string | null
          updated_at: string
          used_fallback_listings: boolean
          used_fallback_rental: boolean
        }
        ComputedFields: never
        Insert: {
          automation_source?: string | null
          composed_payload?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          featured_rental_id?: string | null
          hero_headline: string
          id?: string
          issue_number?: number
          listings_section_replaced?: boolean
          recipient_count?: number | null
          referral_rotation?: string
          rental_section_replaced?: boolean
          resend_broadcast_id?: string | null
          sale_listing_ids?: string[] | null
          scheduled_for?: string | null
          section_label_rental?: string | null
          section_label_sale?: string | null
          send_day?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["marketing_send_status"]
          subject_line: string
          test_message_id?: string | null
          updated_at?: string
          used_fallback_listings?: boolean
          used_fallback_rental?: boolean
        }
        Update: {
          automation_source?: string | null
          composed_payload?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          featured_rental_id?: string | null
          hero_headline?: string
          id?: string
          issue_number?: number
          listings_section_replaced?: boolean
          recipient_count?: number | null
          referral_rotation?: string
          rental_section_replaced?: boolean
          resend_broadcast_id?: string | null
          sale_listing_ids?: string[] | null
          scheduled_for?: string | null
          section_label_rental?: string | null
          section_label_sale?: string | null
          send_day?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["marketing_send_status"]
          subject_line?: string
          test_message_id?: string | null
          updated_at?: string
          used_fallback_listings?: boolean
          used_fallback_rental?: boolean
        }
        Relationships: []
      }
      email_test_sends: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          id: string
          recipient_email: string
          send_id: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          id?: string
          recipient_email: string
          send_id: string
          sent_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          id?: string
          recipient_email?: string
          send_id?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_test_sends_send_id_fkey"
            columns: ["send_id"]
            isOneToOne: false
            referencedRelation: "email_sends"
            referencedColumns: ["id"]
          },
        ]
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      email_unsubscribes: {
        Row: {
          email: string
          id: string
          reason: string | null
          unsubscribed_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          reason?: string | null
          unsubscribed_at?: string
          user_id?: string | null
        }
        Update: {
          email?: string
          id?: string
          reason?: string | null
          unsubscribed_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      error_events: {
        Row: {
          action: string | null
          alert_count: number
          alert_sent_at: string | null
          boost_id: string | null
          created_at: string
          endpoint: string | null
          error_message: string | null
          error_type: string | null
          fingerprint: string
          id: string
          internal_notes: string | null
          listing_id: string | null
          metadata: NonNullable<Json>
          method: string | null
          occurred_at: string
          page_url: string | null
          payment_id: string | null
          priority: string
          reference_code: string
          resolved: boolean
          resolved_at: string | null
          resolved_by: string | null
          session_id: string | null
          source: string
          stack: string | null
          status_code: number | null
          updated_at: string
          user_agent: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          alert_count?: number
          alert_sent_at?: string | null
          boost_id?: string | null
          created_at?: string
          endpoint?: string | null
          error_message?: string | null
          error_type?: string | null
          fingerprint: string
          id?: string
          internal_notes?: string | null
          listing_id?: string | null
          metadata?: NonNullable<Json>
          method?: string | null
          occurred_at?: string
          page_url?: string | null
          payment_id?: string | null
          priority?: string
          reference_code: string
          resolved?: boolean
          resolved_at?: string | null
          resolved_by?: string | null
          session_id?: string | null
          source?: string
          stack?: string | null
          status_code?: number | null
          updated_at?: string
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string | null
          alert_count?: number
          alert_sent_at?: string | null
          boost_id?: string | null
          created_at?: string
          endpoint?: string | null
          error_message?: string | null
          error_type?: string | null
          fingerprint?: string
          id?: string
          internal_notes?: string | null
          listing_id?: string | null
          metadata?: NonNullable<Json>
          method?: string | null
          occurred_at?: string
          page_url?: string | null
          payment_id?: string | null
          priority?: string
          reference_code?: string
          resolved?: boolean
          resolved_at?: string | null
          resolved_by?: string | null
          session_id?: string | null
          source?: string
          stack?: string | null
          status_code?: number | null
          updated_at?: string
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_email_sent: {
        Row: {
          attempts: number
          context_id: string
          context_type: string
          dispatch_status: string
          id: string
          last_error: string | null
          recipient_email: string
          sent_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          context_id: string
          context_type: string
          dispatch_status?: string
          id?: string
          last_error?: string | null
          recipient_email: string
          sent_at?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          context_id?: string
          context_type?: string
          dispatch_status?: string
          id?: string
          last_error?: string | null
          recipient_email?: string
          sent_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      feedback_submissions: {
        Row: {
          context_id: string | null
          context_type: string
          created_at: string
          email: string | null
          id: string
          message: string | null
          metadata: Json | null
          nps: number | null
          rating: number | null
          reviewed_at: string | null
          reviewed_by: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          context_id?: string | null
          context_type: string
          created_at?: string
          email?: string | null
          id?: string
          message?: string | null
          metadata?: Json | null
          nps?: number | null
          rating?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          user_id?: string | null
        }
        Update: {
          context_id?: string | null
          context_type?: string
          created_at?: string
          email?: string | null
          id?: string
          message?: string | null
          metadata?: Json | null
          nps?: number | null
          rating?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      financing_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          listing_id: string | null
          name: string | null
          provider: string
          source: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          listing_id?: string | null
          name?: string | null
          provider?: string
          source?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          listing_id?: string | null
          name?: string | null
          provider?: string
          source?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financing_leads_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financing_leads_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      freight_requests: {
        Row: {
          admin_notes: string | null
          contact_email: string
          contact_name: string
          contact_phone: string
          created_at: string
          deliver_by_date: string | null
          delivery_city: string | null
          delivery_location: string
          delivery_property_type: string | null
          delivery_state: string | null
          delivery_street: string | null
          delivery_zip: string | null
          equipment_type: string
          height_ft: string | null
          id: string
          length_ft: string | null
          notes: string | null
          paypal_invoice_id: string | null
          paypal_invoice_url: string | null
          pickup_city: string | null
          pickup_date: string | null
          pickup_location: string
          pickup_property_type: string | null
          pickup_state: string | null
          pickup_street: string | null
          pickup_zip: string | null
          quote_amount_cents: number | null
          quote_notes: string | null
          quote_sent_at: string | null
          quote_transit_days: string | null
          quoted_at: string | null
          quoted_by: string | null
          runs_and_drives: string | null
          source_page: string | null
          status: string
          transport_type: string | null
          updated_at: string
          user_id: string | null
          weight_lbs: string | null
          width_ft: string | null
          year: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          contact_email: string
          contact_name: string
          contact_phone: string
          created_at?: string
          deliver_by_date?: string | null
          delivery_city?: string | null
          delivery_location: string
          delivery_property_type?: string | null
          delivery_state?: string | null
          delivery_street?: string | null
          delivery_zip?: string | null
          equipment_type: string
          height_ft?: string | null
          id?: string
          length_ft?: string | null
          notes?: string | null
          paypal_invoice_id?: string | null
          paypal_invoice_url?: string | null
          pickup_city?: string | null
          pickup_date?: string | null
          pickup_location: string
          pickup_property_type?: string | null
          pickup_state?: string | null
          pickup_street?: string | null
          pickup_zip?: string | null
          quote_amount_cents?: number | null
          quote_notes?: string | null
          quote_sent_at?: string | null
          quote_transit_days?: string | null
          quoted_at?: string | null
          quoted_by?: string | null
          runs_and_drives?: string | null
          source_page?: string | null
          status?: string
          transport_type?: string | null
          updated_at?: string
          user_id?: string | null
          weight_lbs?: string | null
          width_ft?: string | null
          year?: string | null
        }
        Update: {
          admin_notes?: string | null
          contact_email?: string
          contact_name?: string
          contact_phone?: string
          created_at?: string
          deliver_by_date?: string | null
          delivery_city?: string | null
          delivery_location?: string
          delivery_property_type?: string | null
          delivery_state?: string | null
          delivery_street?: string | null
          delivery_zip?: string | null
          equipment_type?: string
          height_ft?: string | null
          id?: string
          length_ft?: string | null
          notes?: string | null
          paypal_invoice_id?: string | null
          paypal_invoice_url?: string | null
          pickup_city?: string | null
          pickup_date?: string | null
          pickup_location?: string
          pickup_property_type?: string | null
          pickup_state?: string | null
          pickup_street?: string | null
          pickup_zip?: string | null
          quote_amount_cents?: number | null
          quote_notes?: string | null
          quote_sent_at?: string | null
          quote_transit_days?: string | null
          quoted_at?: string | null
          quoted_by?: string | null
          runs_and_drives?: string | null
          source_page?: string | null
          status?: string
          transport_type?: string | null
          updated_at?: string
          user_id?: string | null
          weight_lbs?: string | null
          width_ft?: string | null
          year?: string | null
        }
        Relationships: []
      }
      fulfillment_sessions: {
        Row: {
          arrived_at: string | null
          assigned_driver_user_id: string | null
          booking_id: string | null
          buyer_id: string | null
          cancelled_at: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          delivered_at: string | null
          destination_label: string | null
          destination_latitude: number | null
          destination_longitude: number | null
          driver_email: string | null
          driver_name: string | null
          driver_phone: string | null
          id: string
          last_accuracy_m: number | null
          last_latitude: number | null
          last_location_at: string | null
          last_longitude: number | null
          listing_id: string | null
          location_consent: boolean
          location_consent_at: string | null
          location_consent_by: string | null
          location_consent_version: string | null
          mode: string
          notes: string | null
          route_distance_meters: number | null
          route_duration_seconds: number | null
          route_polyline: string | null
          route_provider: string | null
          route_updated_at: string | null
          sale_transaction_id: string | null
          seller_id: string
          started_at: string | null
          status: string
          tracking_active: boolean
          tracking_ended_at: string | null
          tracking_paused: boolean
          tracking_started_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arrived_at?: string | null
          assigned_driver_user_id?: string | null
          booking_id?: string | null
          buyer_id?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          delivered_at?: string | null
          destination_label?: string | null
          destination_latitude?: number | null
          destination_longitude?: number | null
          driver_email?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          id?: string
          last_accuracy_m?: number | null
          last_latitude?: number | null
          last_location_at?: string | null
          last_longitude?: number | null
          listing_id?: string | null
          location_consent?: boolean
          location_consent_at?: string | null
          location_consent_by?: string | null
          location_consent_version?: string | null
          mode: string
          notes?: string | null
          route_distance_meters?: number | null
          route_duration_seconds?: number | null
          route_polyline?: string | null
          route_provider?: string | null
          route_updated_at?: string | null
          sale_transaction_id?: string | null
          seller_id: string
          started_at?: string | null
          status?: string
          tracking_active?: boolean
          tracking_ended_at?: string | null
          tracking_paused?: boolean
          tracking_started_at?: string | null
          updated_at?: string
        }
        Update: {
          arrived_at?: string | null
          assigned_driver_user_id?: string | null
          booking_id?: string | null
          buyer_id?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          delivered_at?: string | null
          destination_label?: string | null
          destination_latitude?: number | null
          destination_longitude?: number | null
          driver_email?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          id?: string
          last_accuracy_m?: number | null
          last_latitude?: number | null
          last_location_at?: string | null
          last_longitude?: number | null
          listing_id?: string | null
          location_consent?: boolean
          location_consent_at?: string | null
          location_consent_by?: string | null
          location_consent_version?: string | null
          mode?: string
          notes?: string | null
          route_distance_meters?: number | null
          route_duration_seconds?: number | null
          route_polyline?: string | null
          route_provider?: string | null
          route_updated_at?: string | null
          sale_transaction_id?: string | null
          seller_id?: string
          started_at?: string | null
          status?: string
          tracking_active?: boolean
          tracking_ended_at?: string | null
          tracking_paused?: boolean
          tracking_started_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fulfillment_sessions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fulfillment_sessions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fulfillment_sessions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fulfillment_sessions_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      geo_lookup_cache: {
        Row: {
          cache_key: string
          fetched_at: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          fetched_at?: string
          payload: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          fetched_at?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      gps_trip_events: {
        Row: {
          accuracy_m: number | null
          created_at: string
          fulfillment_session_id: string
          id: string
          latitude: number
          longitude: number
          recorded_at: string
          source: string
        }
        ComputedFields: never
        Insert: {
          accuracy_m?: number | null
          created_at?: string
          fulfillment_session_id: string
          id?: string
          latitude: number
          longitude: number
          recorded_at?: string
          source?: string
        }
        Update: {
          accuracy_m?: number | null
          created_at?: string
          fulfillment_session_id?: string
          id?: string
          latitude?: number
          longitude?: number
          recorded_at?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "gps_trip_events_fulfillment_session_id_fkey"
            columns: ["fulfillment_session_id"]
            isOneToOne: false
            referencedRelation: "fulfillment_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_outreach_audit: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          record_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          record_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          record_id?: string | null
        }
        Relationships: []
      }
      growth_outreach_batches: {
        Row: {
          audit: NonNullable<Json>
          created_at: string
          created_by: string
          founder_approved_at: string | null
          founder_approved_by: string | null
          id: string
          lead_ids: string[]
          provider_batch_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          audit: NonNullable<Json>
          created_at?: string
          created_by: string
          founder_approved_at?: string | null
          founder_approved_by?: string | null
          id?: string
          lead_ids: string[]
          provider_batch_id?: string | null
          status?: string
        }
        Update: {
          audit?: NonNullable<Json>
          created_at?: string
          created_by?: string
          founder_approved_at?: string | null
          founder_approved_by?: string | null
          id?: string
          lead_ids?: string[]
          provider_batch_id?: string | null
          status?: string
        }
        Relationships: []
      }
      growth_outreach_config: {
        Row: {
          agent_id: string | null
          calling_enabled: boolean
          created_at: string
          founder_user_id: string | null
          id: boolean
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          calling_enabled?: boolean
          created_at?: string
          founder_user_id?: string | null
          id?: boolean
        }
        Update: {
          agent_id?: string | null
          calling_enabled?: boolean
          created_at?: string
          founder_user_id?: string | null
          id?: boolean
        }
        Relationships: []
      }
      growth_outreach_consent: {
        Row: {
          accepted_at: string
          ai_marketing: boolean
          channel: string
          created_at: string
          dnc_checked_at: string | null
          evidence_text: string
          id: string
          jurisdiction_approved: boolean
          lead_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          revoked_at: string | null
          source: string
          state: string
          status: string
          timezone: string
          vendibook_named: boolean
          window_end: number
          window_start: number
        }
        ComputedFields: never
        Insert: {
          accepted_at: string
          ai_marketing?: boolean
          channel: string
          created_at?: string
          dnc_checked_at?: string | null
          evidence_text: string
          id?: string
          jurisdiction_approved?: boolean
          lead_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          revoked_at?: string | null
          source: string
          state: string
          status?: string
          timezone: string
          vendibook_named?: boolean
          window_end?: number
          window_start?: number
        }
        Update: {
          accepted_at?: string
          ai_marketing?: boolean
          channel?: string
          created_at?: string
          dnc_checked_at?: string | null
          evidence_text?: string
          id?: string
          jurisdiction_approved?: boolean
          lead_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          revoked_at?: string | null
          source?: string
          state?: string
          status?: string
          timezone?: string
          vendibook_named?: boolean
          window_end?: number
          window_start?: number
        }
        Relationships: [
          {
            foreignKeyName: "growth_outreach_consent_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "growth_outreach_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_outreach_followups: {
        Row: {
          created_at: string
          created_by: string
          draft: string
          id: string
          lead_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          draft: string
          id?: string
          lead_id: string
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          draft?: string
          id?: string
          lead_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_outreach_followups_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "growth_outreach_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_outreach_leads: {
        Row: {
          attempts: number
          business_name: string
          context: NonNullable<Json>
          created_at: string
          created_by: string
          disposition: string
          id: string
          market: string
          phone: string
          prospect_name: string
          record_id: string
          segment: string
          state: string
          suppressed: boolean
          timezone: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          business_name?: string
          context?: NonNullable<Json>
          created_at?: string
          created_by: string
          disposition?: string
          id?: string
          market?: string
          phone: string
          prospect_name?: string
          record_id: string
          segment: string
          state?: string
          suppressed?: boolean
          timezone?: string
        }
        Update: {
          attempts?: number
          business_name?: string
          context?: NonNullable<Json>
          created_at?: string
          created_by?: string
          disposition?: string
          id?: string
          market?: string
          phone?: string
          prospect_name?: string
          record_id?: string
          segment?: string
          state?: string
          suppressed?: boolean
          timezone?: string
        }
        Relationships: []
      }
      growth_outreach_suppressions: {
        Row: {
          created_at: string
          created_by: string
          phone: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          phone: string
          reason: string
        }
        Update: {
          created_at?: string
          created_by?: string
          phone?: string
          reason?: string
        }
        Relationships: []
      }
      guest_checkout_drafts: {
        Row: {
          completed_at: string | null
          created_at: string
          email: string
          email_24h_sent_at: string | null
          email_2h_sent_at: string | null
          end_date: string | null
          flow: string
          id: string
          listing_id: string
          request_only: boolean
          resume_path: string | null
          start_date: string | null
          total_price: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          email: string
          email_24h_sent_at?: string | null
          email_2h_sent_at?: string | null
          end_date?: string | null
          flow: string
          id?: string
          listing_id: string
          request_only?: boolean
          resume_path?: string | null
          start_date?: string | null
          total_price?: number | null
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          email?: string
          email_24h_sent_at?: string | null
          email_2h_sent_at?: string | null
          end_date?: string | null
          flow?: string
          id?: string
          listing_id?: string
          request_only?: boolean
          resume_path?: string | null
          start_date?: string | null
          total_price?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      handoff_exceptions: {
        Row: {
          created_at: string
          description: string
          handoff_session_id: string
          id: string
          reported_by: string | null
          reported_by_role: string | null
          severity: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          handoff_session_id: string
          id?: string
          reported_by?: string | null
          reported_by_role?: string | null
          severity?: string
        }
        Update: {
          created_at?: string
          description?: string
          handoff_session_id?: string
          id?: string
          reported_by?: string | null
          reported_by_role?: string | null
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "handoff_exceptions_handoff_session_id_fkey"
            columns: ["handoff_session_id"]
            isOneToOne: false
            referencedRelation: "handoff_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      handoff_media: {
        Row: {
          byte_size: number | null
          created_at: string
          duration_seconds: number | null
          handoff_session_id: string
          id: string
          kind: string
          media_type: string
          storage_bucket: string
          storage_path: string
          uploaded_by: string | null
          uploaded_by_role: string | null
        }
        ComputedFields: never
        Insert: {
          byte_size?: number | null
          created_at?: string
          duration_seconds?: number | null
          handoff_session_id: string
          id?: string
          kind?: string
          media_type: string
          storage_bucket?: string
          storage_path: string
          uploaded_by?: string | null
          uploaded_by_role?: string | null
        }
        Update: {
          byte_size?: number | null
          created_at?: string
          duration_seconds?: number | null
          handoff_session_id?: string
          id?: string
          kind?: string
          media_type?: string
          storage_bucket?: string
          storage_path?: string
          uploaded_by?: string | null
          uploaded_by_role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "handoff_media_handoff_session_id_fkey"
            columns: ["handoff_session_id"]
            isOneToOne: false
            referencedRelation: "handoff_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      handoff_sessions: {
        Row: {
          booking_id: string | null
          buyer_decision: string | null
          buyer_decision_at: string | null
          buyer_decision_notes: string | null
          buyer_id: string | null
          completed_at: string | null
          created_at: string
          finalized: boolean
          fulfillment_session_id: string | null
          id: string
          listing_id: string | null
          location_captured_at: string | null
          location_lat: number | null
          location_lng: number | null
          mode: string
          pickup_code: string | null
          pickup_code_verified_at: string | null
          recording_consent_buyer_at: string | null
          recording_consent_seller_at: string | null
          sale_transaction_id: string | null
          seller_id: string
          started_at: string
          status: string
          updated_at: string
          walkthrough_completed_at: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          buyer_decision?: string | null
          buyer_decision_at?: string | null
          buyer_decision_notes?: string | null
          buyer_id?: string | null
          completed_at?: string | null
          created_at?: string
          finalized?: boolean
          fulfillment_session_id?: string | null
          id?: string
          listing_id?: string | null
          location_captured_at?: string | null
          location_lat?: number | null
          location_lng?: number | null
          mode: string
          pickup_code?: string | null
          pickup_code_verified_at?: string | null
          recording_consent_buyer_at?: string | null
          recording_consent_seller_at?: string | null
          sale_transaction_id?: string | null
          seller_id: string
          started_at?: string
          status?: string
          updated_at?: string
          walkthrough_completed_at?: string | null
        }
        Update: {
          booking_id?: string | null
          buyer_decision?: string | null
          buyer_decision_at?: string | null
          buyer_decision_notes?: string | null
          buyer_id?: string | null
          completed_at?: string | null
          created_at?: string
          finalized?: boolean
          fulfillment_session_id?: string | null
          id?: string
          listing_id?: string | null
          location_captured_at?: string | null
          location_lat?: number | null
          location_lng?: number | null
          mode?: string
          pickup_code?: string | null
          pickup_code_verified_at?: string | null
          recording_consent_buyer_at?: string | null
          recording_consent_seller_at?: string | null
          sale_transaction_id?: string | null
          seller_id?: string
          started_at?: string
          status?: string
          updated_at?: string
          walkthrough_completed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "handoff_sessions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "handoff_sessions_fulfillment_session_id_fkey"
            columns: ["fulfillment_session_id"]
            isOneToOne: false
            referencedRelation: "fulfillment_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "handoff_sessions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "handoff_sessions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "handoff_sessions_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      handoff_signatures: {
        Row: {
          acknowledgment_type: string | null
          created_at: string
          document_id: string | null
          envelope_id: string | null
          handoff_session_id: string
          id: string
          last_error: string | null
          provider: string
          signed_at: string | null
          signed_document_path: string | null
          signer_email: string | null
          signer_role: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acknowledgment_type?: string | null
          created_at?: string
          document_id?: string | null
          envelope_id?: string | null
          handoff_session_id: string
          id?: string
          last_error?: string | null
          provider?: string
          signed_at?: string | null
          signed_document_path?: string | null
          signer_email?: string | null
          signer_role?: string
          status?: string
          updated_at?: string
        }
        Update: {
          acknowledgment_type?: string | null
          created_at?: string
          document_id?: string | null
          envelope_id?: string | null
          handoff_session_id?: string
          id?: string
          last_error?: string | null
          provider?: string
          signed_at?: string | null
          signed_document_path?: string | null
          signer_email?: string | null
          signer_role?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "handoff_signatures_handoff_session_id_fkey"
            columns: ["handoff_session_id"]
            isOneToOne: false
            referencedRelation: "handoff_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      host_payment_eligibility: {
        Row: {
          charges_enabled: boolean
          created_at: string
          details_submitted: boolean
          disabled_reason: string | null
          last_synced_at: string
          onboarding_complete: boolean
          payouts_enabled: boolean
          requirements_currently_due: NonNullable<Json>
          stripe_account_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          charges_enabled?: boolean
          created_at?: string
          details_submitted?: boolean
          disabled_reason?: string | null
          last_synced_at?: string
          onboarding_complete?: boolean
          payouts_enabled?: boolean
          requirements_currently_due?: NonNullable<Json>
          stripe_account_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          charges_enabled?: boolean
          created_at?: string
          details_submitted?: boolean
          disabled_reason?: string | null
          last_synced_at?: string
          onboarding_complete?: boolean
          payouts_enabled?: boolean
          requirements_currently_due?: NonNullable<Json>
          stripe_account_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      host_subscriptions: {
        Row: {
          cancel_at: string | null
          cancel_at_period_end: boolean
          consent_id: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          flag_reason: string | null
          flagged_at: string | null
          getting_started_sent_at: string | null
          id: string
          last_error: Json | null
          metadata: NonNullable<Json>
          payment_provider: Database["public"]["Enums"]["payment_provider"]
          paypal_subscription_id: string | null
          revoke_at_period_end: boolean
          square_subscription_id: string | null
          status: string
          stripe_customer_id: string | null
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          tier: string
          trial_end: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at?: string | null
          cancel_at_period_end?: boolean
          consent_id?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          flag_reason?: string | null
          flagged_at?: string | null
          getting_started_sent_at?: string | null
          id?: string
          last_error?: Json | null
          metadata?: NonNullable<Json>
          payment_provider?: Database["public"]["Enums"]["payment_provider"]
          paypal_subscription_id?: string | null
          revoke_at_period_end?: boolean
          square_subscription_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          tier: string
          trial_end?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at?: string | null
          cancel_at_period_end?: boolean
          consent_id?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          flag_reason?: string | null
          flagged_at?: string | null
          getting_started_sent_at?: string | null
          id?: string
          last_error?: Json | null
          metadata?: NonNullable<Json>
          payment_provider?: Database["public"]["Enums"]["payment_provider"]
          paypal_subscription_id?: string | null
          revoke_at_period_end?: boolean
          square_subscription_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          tier?: string
          trial_end?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "host_subscriptions_consent_id_fkey"
            columns: ["consent_id"]
            isOneToOne: false
            referencedRelation: "user_consents"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_acceptances: {
        Row: {
          accepted_at: string
          content_hash: string | null
          created_at: string
          document_id: string | null
          document_slug: string
          document_version: string
          granted_permissions: NonNullable<Json>
          id: string
          ip_address: string | null
          locale: string | null
          related_entity_id: string | null
          related_entity_type: string | null
          route: string | null
          security_metadata: NonNullable<Json>
          surface: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          content_hash?: string | null
          created_at?: string
          document_id?: string | null
          document_slug: string
          document_version: string
          granted_permissions?: NonNullable<Json>
          id?: string
          ip_address?: string | null
          locale?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          route?: string | null
          security_metadata?: NonNullable<Json>
          surface?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string
          content_hash?: string | null
          created_at?: string
          document_id?: string | null
          document_slug?: string
          document_version?: string
          granted_permissions?: NonNullable<Json>
          id?: string
          ip_address?: string | null
          locale?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          route?: string | null
          security_metadata?: NonNullable<Json>
          surface?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_acceptances_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "legal_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_documents: {
        Row: {
          body_markdown: string
          change_summary: string | null
          content_hash: string
          created_at: string
          created_by: string | null
          document_type: string
          effective_at: string
          id: string
          requires_reacceptance: boolean
          slug: string
          status: string
          summary: string | null
          title: string
          version: string
        }
        ComputedFields: never
        Insert: {
          body_markdown: string
          change_summary?: string | null
          content_hash: string
          created_at?: string
          created_by?: string | null
          document_type: string
          effective_at?: string
          id?: string
          requires_reacceptance?: boolean
          slug: string
          status?: string
          summary?: string | null
          title: string
          version: string
        }
        Update: {
          body_markdown?: string
          change_summary?: string | null
          content_hash?: string
          created_at?: string
          created_by?: string | null
          document_type?: string
          effective_at?: string
          id?: string
          requires_reacceptance?: boolean
          slug?: string
          status?: string
          summary?: string | null
          title?: string
          version?: string
        }
        Relationships: []
      }
      listing_ai_insights: {
        Row: {
          competitor_summary: Json | null
          created_at: string
          expires_at: string
          generated_at: string
          health_score: number
          host_id: string
          id: string
          listing_id: string
          model_used: string
          recommendations: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          competitor_summary?: Json | null
          created_at?: string
          expires_at?: string
          generated_at?: string
          health_score: number
          host_id: string
          id?: string
          listing_id: string
          model_used?: string
          recommendations?: NonNullable<Json>
        }
        Update: {
          competitor_summary?: Json | null
          created_at?: string
          expires_at?: string
          generated_at?: string
          health_score?: number
          host_id?: string
          id?: string
          listing_id?: string
          model_used?: string
          recommendations?: NonNullable<Json>
        }
        Relationships: []
      }
      listing_ai_media: {
        Row: {
          created_at: string
          duration_seconds: number | null
          id: string
          listing_id: string
          media_type: string
          source_hash: string | null
          url: string
          voice_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          listing_id: string
          media_type: string
          source_hash?: string | null
          url: string
          voice_id?: string | null
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          listing_id?: string
          media_type?: string
          source_hash?: string | null
          url?: string
          voice_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_ai_media_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_ai_media_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_analytics_daily: {
        Row: {
          bookings: number
          created_at: string
          date: string
          host_id: string
          id: string
          inquiries: number
          listing_id: string
          revenue: number
          source_breakdown: NonNullable<Json>
          unique_viewers: number
          updated_at: string
          views: number
        }
        ComputedFields: never
        Insert: {
          bookings?: number
          created_at?: string
          date: string
          host_id: string
          id?: string
          inquiries?: number
          listing_id: string
          revenue?: number
          source_breakdown?: NonNullable<Json>
          unique_viewers?: number
          updated_at?: string
          views?: number
        }
        Update: {
          bookings?: number
          created_at?: string
          date?: string
          host_id?: string
          id?: string
          inquiries?: number
          listing_id?: string
          revenue?: number
          source_breakdown?: NonNullable<Json>
          unique_viewers?: number
          updated_at?: string
          views?: number
        }
        Relationships: []
      }
      listing_blocked_dates: {
        Row: {
          blocked_date: string
          created_at: string
          host_id: string
          id: string
          listing_id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          blocked_date: string
          created_at?: string
          host_id: string
          id?: string
          listing_id: string
          reason?: string | null
        }
        Update: {
          blocked_date?: string
          created_at?: string
          host_id?: string
          id?: string
          listing_id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_blocked_dates_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_blocked_dates_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_blocked_times: {
        Row: {
          blocked_date: string
          created_at: string
          end_time: string
          host_id: string
          id: string
          listing_id: string
          reason: string | null
          start_time: string
        }
        ComputedFields: never
        Insert: {
          blocked_date: string
          created_at?: string
          end_time: string
          host_id: string
          id?: string
          listing_id: string
          reason?: string | null
          start_time: string
        }
        Update: {
          blocked_date?: string
          created_at?: string
          end_time?: string
          host_id?: string
          id?: string
          listing_id?: string
          reason?: string | null
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_blocked_times_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_blocked_times_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_completeness: {
        Row: {
          computed_at: string
          listing_id: string
          missing_sections: string[]
          readiness_level: Database["public"]["Enums"]["listing_readiness_level"]
          score: number
          score_version: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          listing_id: string
          missing_sections?: string[]
          readiness_level?: Database["public"]["Enums"]["listing_readiness_level"]
          score?: number
          score_version?: number
          updated_at?: string
        }
        Update: {
          computed_at?: string
          listing_id?: string
          missing_sections?: string[]
          readiness_level?: Database["public"]["Enums"]["listing_readiness_level"]
          score?: number
          score_version?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_completeness_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_completeness_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_concierge_agreements: {
        Row: {
          accepted_at: string
          agreement_kind: string
          agreement_version: string
          id: string
          ip_address: string | null
          order_id: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          agreement_kind: string
          agreement_version: string
          id?: string
          ip_address?: string | null
          order_id?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string
          agreement_kind?: string
          agreement_version?: string
          id?: string
          ip_address?: string | null
          order_id?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_concierge_agreements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "listing_concierge_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_concierge_config: {
        Row: {
          copy: NonNullable<Json>
          created_at: string
          currency: string
          id: boolean
          included_revisions: number
          is_available: boolean
          price_cents: number
          specialist_contact_enabled: boolean
          terms_version: string
          turnaround_business_days: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          copy?: NonNullable<Json>
          created_at?: string
          currency?: string
          id?: boolean
          included_revisions?: number
          is_available?: boolean
          price_cents?: number
          specialist_contact_enabled?: boolean
          terms_version?: string
          turnaround_business_days?: number
          updated_at?: string
        }
        Update: {
          copy?: NonNullable<Json>
          created_at?: string
          currency?: string
          id?: boolean
          included_revisions?: number
          is_available?: boolean
          price_cents?: number
          specialist_contact_enabled?: boolean
          terms_version?: string
          turnaround_business_days?: number
          updated_at?: string
        }
        Relationships: []
      }
      listing_concierge_events: {
        Row: {
          actor_id: string | null
          actor_role: string
          code: string
          created_at: string
          from_status:
            | Database["public"]["Enums"]["concierge_order_status"]
            | null
          id: string
          metadata: NonNullable<Json>
          order_id: string
          to_status:
            | Database["public"]["Enums"]["concierge_order_status"]
            | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_role?: string
          code: string
          created_at?: string
          from_status?:
            | Database["public"]["Enums"]["concierge_order_status"]
            | null
          id?: string
          metadata?: NonNullable<Json>
          order_id: string
          to_status?:
            | Database["public"]["Enums"]["concierge_order_status"]
            | null
        }
        Update: {
          actor_id?: string | null
          actor_role?: string
          code?: string
          created_at?: string
          from_status?:
            | Database["public"]["Enums"]["concierge_order_status"]
            | null
          id?: string
          metadata?: NonNullable<Json>
          order_id?: string
          to_status?:
            | Database["public"]["Enums"]["concierge_order_status"]
            | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_concierge_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "listing_concierge_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_concierge_messages: {
        Row: {
          answered_at: string | null
          author_id: string | null
          author_role: string
          body: string
          created_at: string
          id: string
          internal: boolean
          kind: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string | null
          author_id?: string | null
          author_role?: string
          body: string
          created_at?: string
          id?: string
          internal?: boolean
          kind?: string
          order_id: string
        }
        Update: {
          answered_at?: string | null
          author_id?: string | null
          author_role?: string
          body?: string
          created_at?: string
          id?: string
          internal?: boolean
          kind?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_concierge_messages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "listing_concierge_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_concierge_orders: {
        Row: {
          approved_at: string | null
          assigned_reviewer_id: string | null
          canceled_at: string | null
          config_snapshot: NonNullable<Json>
          contact_availability: string | null
          contact_method: string | null
          created_at: string
          currency: string
          draft_delivered_at: string | null
          id: string
          idempotency_key: string
          intake: NonNullable<Json>
          intake_submitted_at: string | null
          intake_version: number
          internal_notes: string | null
          listing_id: string | null
          paid_at: string | null
          payment_record_id: string | null
          payment_status: string
          paypal_capture_id: string | null
          paypal_order_id: string | null
          price_cents: number
          published_at: string | null
          refund_status: string | null
          refunded_at: string | null
          refunded_cents: number
          reviewer_completed_at: string | null
          reviewer_completed_by: string | null
          revision_count: number
          revision_requested_at: string | null
          revisions_included: number
          specialist_contact_requested: boolean
          status: Database["public"]["Enums"]["concierge_order_status"]
          updated_at: string
          uploads: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          assigned_reviewer_id?: string | null
          canceled_at?: string | null
          config_snapshot?: NonNullable<Json>
          contact_availability?: string | null
          contact_method?: string | null
          created_at?: string
          currency?: string
          draft_delivered_at?: string | null
          id?: string
          idempotency_key: string
          intake?: NonNullable<Json>
          intake_submitted_at?: string | null
          intake_version?: number
          internal_notes?: string | null
          listing_id?: string | null
          paid_at?: string | null
          payment_record_id?: string | null
          payment_status?: string
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          price_cents: number
          published_at?: string | null
          refund_status?: string | null
          refunded_at?: string | null
          refunded_cents?: number
          reviewer_completed_at?: string | null
          reviewer_completed_by?: string | null
          revision_count?: number
          revision_requested_at?: string | null
          revisions_included?: number
          specialist_contact_requested?: boolean
          status?: Database["public"]["Enums"]["concierge_order_status"]
          updated_at?: string
          uploads?: NonNullable<Json>
          user_id: string
        }
        Update: {
          approved_at?: string | null
          assigned_reviewer_id?: string | null
          canceled_at?: string | null
          config_snapshot?: NonNullable<Json>
          contact_availability?: string | null
          contact_method?: string | null
          created_at?: string
          currency?: string
          draft_delivered_at?: string | null
          id?: string
          idempotency_key?: string
          intake?: NonNullable<Json>
          intake_submitted_at?: string | null
          intake_version?: number
          internal_notes?: string | null
          listing_id?: string | null
          paid_at?: string | null
          payment_record_id?: string | null
          payment_status?: string
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          price_cents?: number
          published_at?: string | null
          refund_status?: string | null
          refunded_at?: string | null
          refunded_cents?: number
          reviewer_completed_at?: string | null
          reviewer_completed_by?: string | null
          revision_count?: number
          revision_requested_at?: string | null
          revisions_included?: number
          specialist_contact_requested?: boolean
          status?: Database["public"]["Enums"]["concierge_order_status"]
          updated_at?: string
          uploads?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_concierge_orders_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_concierge_orders_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_concierge_orders_payment_record_id_fkey"
            columns: ["payment_record_id"]
            isOneToOne: false
            referencedRelation: "payment_records"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_contact_redactions: {
        Row: {
          created_at: string
          field: string
          host_id: string | null
          id: string
          kinds: string[]
          listing_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          field: string
          host_id?: string | null
          id?: string
          kinds: string[]
          listing_id: string
        }
        Update: {
          created_at?: string
          field?: string
          host_id?: string | null
          id?: string
          kinds?: string[]
          listing_id?: string
        }
        Relationships: []
      }
      listing_events: {
        Row: {
          created_at: string
          description: string | null
          end_time: string | null
          event_date: string | null
          event_type: string
          host_id: string
          id: string
          image_url: string | null
          is_active: boolean | null
          is_recurring: boolean | null
          listing_id: string
          recurrence_pattern: string | null
          start_time: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          end_time?: string | null
          event_date?: string | null
          event_type?: string
          host_id: string
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_recurring?: boolean | null
          listing_id: string
          recurrence_pattern?: string | null
          start_time?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          end_time?: string | null
          event_date?: string | null
          event_type?: string
          host_id?: string
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_recurring?: boolean | null
          listing_id?: string
          recurrence_pattern?: string | null
          start_time?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_events_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_events_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_financing_preferences: {
        Row: {
          created_at: string
          disclosure_accepted_at: string | null
          disclosure_version: string | null
          equinox_opt_in: boolean
          host_id: string
          include_vin: boolean
          listing_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          disclosure_accepted_at?: string | null
          disclosure_version?: string | null
          equinox_opt_in?: boolean
          host_id: string
          include_vin?: boolean
          listing_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          disclosure_accepted_at?: string | null
          disclosure_version?: string | null
          equinox_opt_in?: boolean
          host_id?: string
          include_vin?: boolean
          listing_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_financing_preferences_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_financing_preferences_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_leads: {
        Row: {
          created_at: string
          email: string
          host_id: string
          id: string
          listing_id: string
          message: string | null
          name: string | null
          phone: string | null
          source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          host_id: string
          id?: string
          listing_id: string
          message?: string | null
          name?: string | null
          phone?: string | null
          source?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          host_id?: string
          id?: string
          listing_id?: string
          message?: string | null
          name?: string | null
          phone?: string | null
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_leads_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_leads_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_ownership_details: {
        Row: {
          active_lien: boolean | null
          authority_to_sell: boolean | null
          created_at: string
          documents_available: boolean | null
          host_id: string
          id: string
          lien_holder_name: string | null
          lien_release_available: boolean | null
          listing_id: string
          manufacturer_plate: string | null
          ownership_notes: string | null
          title_name_type: string | null
          title_number: string | null
          title_state: string | null
          title_status: string
          titled_owner: string | null
          updated_at: string
          vin_serial: string | null
        }
        ComputedFields: never
        Insert: {
          active_lien?: boolean | null
          authority_to_sell?: boolean | null
          created_at?: string
          documents_available?: boolean | null
          host_id: string
          id?: string
          lien_holder_name?: string | null
          lien_release_available?: boolean | null
          listing_id: string
          manufacturer_plate?: string | null
          ownership_notes?: string | null
          title_name_type?: string | null
          title_number?: string | null
          title_state?: string | null
          title_status: string
          titled_owner?: string | null
          updated_at?: string
          vin_serial?: string | null
        }
        Update: {
          active_lien?: boolean | null
          authority_to_sell?: boolean | null
          created_at?: string
          documents_available?: boolean | null
          host_id?: string
          id?: string
          lien_holder_name?: string | null
          lien_release_available?: boolean | null
          listing_id?: string
          manufacturer_plate?: string | null
          ownership_notes?: string | null
          title_name_type?: string | null
          title_number?: string | null
          title_state?: string | null
          title_status?: string
          titled_owner?: string | null
          updated_at?: string
          vin_serial?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_ownership_details_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_ownership_details_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_promotions: {
        Row: {
          active: boolean
          created_at: string
          ends_at: string
          id: string
          listing_id: string
          metrics: NonNullable<Json>
          product_id: string
          promo_type: Database["public"]["Enums"]["listing_promo_type"]
          purchase_id: string
          starts_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          ends_at: string
          id?: string
          listing_id: string
          metrics?: NonNullable<Json>
          product_id: string
          promo_type: Database["public"]["Enums"]["listing_promo_type"]
          purchase_id: string
          starts_at?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          ends_at?: string
          id?: string
          listing_id?: string
          metrics?: NonNullable<Json>
          product_id?: string
          promo_type?: Database["public"]["Enums"]["listing_promo_type"]
          purchase_id?: string
          starts_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_promotions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_promotions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_promotions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "monetization_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_promotions_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_pending_reconciliation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_promotions_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_question_askers: {
        Row: {
          asker_notified_at: string | null
          created_at: string
          email: string
          question_id: string
          seller_notified_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          asker_notified_at?: string | null
          created_at?: string
          email: string
          question_id: string
          seller_notified_at?: string | null
          user_id?: string | null
        }
        Update: {
          asker_notified_at?: string | null
          created_at?: string
          email?: string
          question_id?: string
          seller_notified_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_question_askers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: true
            referencedRelation: "listing_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_question_hidden_answers: {
        Row: {
          answer: string
          question_id: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          question_id: string
        }
        Update: {
          answer?: string
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_question_hidden_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: true
            referencedRelation: "listing_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_questions: {
        Row: {
          answer: string | null
          answer_hidden: boolean
          answered_at: string | null
          asker_name: string
          created_at: string
          host_id: string
          id: string
          listing_id: string
          question: string
          status: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answer_hidden?: boolean
          answered_at?: string | null
          asker_name: string
          created_at?: string
          host_id: string
          id?: string
          listing_id: string
          question: string
          status?: string
        }
        Update: {
          answer?: string | null
          answer_hidden?: boolean
          answered_at?: string | null
          asker_name?: string
          created_at?: string
          host_id?: string
          id?: string
          listing_id?: string
          question?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_questions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_questions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_rental_terms: {
        Row: {
          confirmed: boolean
          created_at: string
          id: string
          listing_id: string
          terms: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confirmed?: boolean
          created_at?: string
          id?: string
          listing_id: string
          terms?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          confirmed?: boolean
          created_at?: string
          id?: string
          listing_id?: string
          terms?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_rental_terms_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_rental_terms_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_required_documents: {
        Row: {
          created_at: string
          deadline_offset_hours: number | null
          deadline_type: Database["public"]["Enums"]["document_deadline_type"]
          description: string | null
          document_type: Database["public"]["Enums"]["document_type"]
          id: string
          instructions: string | null
          is_required: boolean
          listing_id: string
          requirement_config: NonNullable<Json>
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deadline_offset_hours?: number | null
          deadline_type?: Database["public"]["Enums"]["document_deadline_type"]
          description?: string | null
          document_type: Database["public"]["Enums"]["document_type"]
          id?: string
          instructions?: string | null
          is_required?: boolean
          listing_id: string
          requirement_config?: NonNullable<Json>
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          deadline_offset_hours?: number | null
          deadline_type?: Database["public"]["Enums"]["document_deadline_type"]
          description?: string | null
          document_type?: Database["public"]["Enums"]["document_type"]
          id?: string
          instructions?: string | null
          is_required?: boolean
          listing_id?: string
          requirement_config?: NonNullable<Json>
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_required_documents_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_required_documents_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_rewards: {
        Row: {
          active_days_count: number
          admin_override: boolean | null
          created_at: string
          disqualified_at: string | null
          disqualified_reason: string | null
          eligible_at: string | null
          id: string
          last_checked_at: string | null
          listing_id: string
          payout_completed_at: string | null
          payout_initiated_at: string | null
          payout_status: string
          promotion_id: string
          published_at: string
          stripe_account_id: string | null
          stripe_transfer_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_days_count?: number
          admin_override?: boolean | null
          created_at?: string
          disqualified_at?: string | null
          disqualified_reason?: string | null
          eligible_at?: string | null
          id?: string
          last_checked_at?: string | null
          listing_id: string
          payout_completed_at?: string | null
          payout_initiated_at?: string | null
          payout_status?: string
          promotion_id: string
          published_at: string
          stripe_account_id?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          active_days_count?: number
          admin_override?: boolean | null
          created_at?: string
          disqualified_at?: string | null
          disqualified_reason?: string | null
          eligible_at?: string | null
          id?: string
          last_checked_at?: string | null
          listing_id?: string
          payout_completed_at?: string | null
          payout_initiated_at?: string | null
          payout_status?: string
          promotion_id?: string
          published_at?: string
          stripe_account_id?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_rewards_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_rewards_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_rewards_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_service_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          order_id: string
          sender_role: string
          sender_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          order_id: string
          sender_role?: string
          sender_user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          order_id?: string
          sender_role?: string
          sender_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_service_messages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "listing_service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_service_orders: {
        Row: {
          admin_user_id: string | null
          approved_at: string | null
          buyer_user_id: string
          created_at: string
          id: string
          intake: NonNullable<Json>
          listing_id: string | null
          product_slug: string
          published_at: string | null
          purchase_id: string | null
          revision_count: number
          status: Database["public"]["Enums"]["listing_service_order_status"]
          turnaround_hours: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_user_id?: string | null
          approved_at?: string | null
          buyer_user_id: string
          created_at?: string
          id?: string
          intake?: NonNullable<Json>
          listing_id?: string | null
          product_slug: string
          published_at?: string | null
          purchase_id?: string | null
          revision_count?: number
          status?: Database["public"]["Enums"]["listing_service_order_status"]
          turnaround_hours?: number | null
          updated_at?: string
        }
        Update: {
          admin_user_id?: string | null
          approved_at?: string | null
          buyer_user_id?: string
          created_at?: string
          id?: string
          intake?: NonNullable<Json>
          listing_id?: string | null
          product_slug?: string
          published_at?: string | null
          purchase_id?: string | null
          revision_count?: number
          status?: Database["public"]["Enums"]["listing_service_order_status"]
          turnaround_hours?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_service_orders_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_service_orders_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_service_orders_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_pending_reconciliation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_service_orders_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_sold_declarations: {
        Row: {
          declared_at: string
          listing_id: string
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          declared_at?: string
          listing_id: string
          seller_id: string
        }
        Update: {
          declared_at?: string
          listing_id?: string
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_sold_declarations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_sold_declarations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_spec_suggestions: {
        Row: {
          accepted_value: Json | null
          confidence: number | null
          created_at: string
          field: string
          id: string
          listing_id: string
          resolved_at: string | null
          section: string
          source: string
          source_text: string | null
          status: string
          suggested_value: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_value?: Json | null
          confidence?: number | null
          created_at?: string
          field: string
          id?: string
          listing_id: string
          resolved_at?: string | null
          section: string
          source?: string
          source_text?: string | null
          status?: string
          suggested_value?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          accepted_value?: Json | null
          confidence?: number | null
          created_at?: string
          field?: string
          id?: string
          listing_id?: string
          resolved_at?: string | null
          section?: string
          source?: string
          source_text?: string | null
          status?: string
          suggested_value?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_spec_suggestions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_spec_suggestions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_specs: {
        Row: {
          condition_details: NonNullable<Json>
          confirmed_sections: string[]
          cooking: NonNullable<Json>
          created_at: string
          dimensions: NonNullable<Json>
          electrical: NonNullable<Json>
          equipment_inventory: NonNullable<Json>
          hood: NonNullable<Json>
          id: string
          inclusions: NonNullable<Json>
          inspections: NonNullable<Json>
          listing_id: string
          mechanical: NonNullable<Json>
          ownership_public: NonNullable<Json>
          plumbing: NonNullable<Json>
          propane: NonNullable<Json>
          q_fresh_water_gal: number | null
          q_grey_water_gal: number | null
          q_has_generator: boolean | null
          q_hood_type: string | null
          q_operational_status: string | null
          q_shore_power: string | null
          refrigeration: NonNullable<Json>
          revision: number
          safety: NonNullable<Json>
          site: NonNullable<Json>
          space: NonNullable<Json>
          trailer: NonNullable<Json>
          updated_at: string
          utilities: NonNullable<Json>
          vehicle: NonNullable<Json>
          viewing: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          condition_details?: NonNullable<Json>
          confirmed_sections?: string[]
          cooking?: NonNullable<Json>
          created_at?: string
          dimensions?: NonNullable<Json>
          electrical?: NonNullable<Json>
          equipment_inventory?: NonNullable<Json>
          hood?: NonNullable<Json>
          id?: string
          inclusions?: NonNullable<Json>
          inspections?: NonNullable<Json>
          listing_id: string
          mechanical?: NonNullable<Json>
          ownership_public?: NonNullable<Json>
          plumbing?: NonNullable<Json>
          propane?: NonNullable<Json>
          q_fresh_water_gal?: never
          q_grey_water_gal?: never
          q_has_generator?: never
          q_hood_type?: never
          q_operational_status?: never
          q_shore_power?: never
          refrigeration?: NonNullable<Json>
          revision?: number
          safety?: NonNullable<Json>
          site?: NonNullable<Json>
          space?: NonNullable<Json>
          trailer?: NonNullable<Json>
          updated_at?: string
          utilities?: NonNullable<Json>
          vehicle?: NonNullable<Json>
          viewing?: NonNullable<Json>
        }
        Update: {
          condition_details?: NonNullable<Json>
          confirmed_sections?: string[]
          cooking?: NonNullable<Json>
          created_at?: string
          dimensions?: NonNullable<Json>
          electrical?: NonNullable<Json>
          equipment_inventory?: NonNullable<Json>
          hood?: NonNullable<Json>
          id?: string
          inclusions?: NonNullable<Json>
          inspections?: NonNullable<Json>
          listing_id?: string
          mechanical?: NonNullable<Json>
          ownership_public?: NonNullable<Json>
          plumbing?: NonNullable<Json>
          propane?: NonNullable<Json>
          q_fresh_water_gal?: never
          q_grey_water_gal?: never
          q_has_generator?: never
          q_hood_type?: never
          q_operational_status?: never
          q_shore_power?: never
          refrigeration?: NonNullable<Json>
          revision?: number
          safety?: NonNullable<Json>
          site?: NonNullable<Json>
          space?: NonNullable<Json>
          trailer?: NonNullable<Json>
          updated_at?: string
          utilities?: NonNullable<Json>
          vehicle?: NonNullable<Json>
          viewing?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "listing_specs_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_specs_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_views: {
        Row: {
          id: string
          listing_id: string
          referrer: string | null
          session_id: string | null
          user_agent: string | null
          viewed_at: string
          viewer_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          listing_id: string
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
          viewed_at?: string
          viewer_id?: string | null
        }
        Update: {
          id?: string
          listing_id?: string
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
          viewed_at?: string
          viewer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_views_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_views_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          accept_card_payment: boolean | null
          accept_cash_payment: boolean | null
          accept_paypal_checkout: boolean
          accepts_offers: boolean
          access_instructions: string | null
          address: string | null
          amenities: string[] | null
          available_from: string | null
          available_to: string | null
          boost_history: NonNullable<Json>
          buffer_time_mins: number | null
          category: Database["public"]["Enums"]["listing_category"]
          city: string | null
          condition: string | null
          coupler_type: string | null
          cover_image_url: string | null
          created_at: string
          creation_session_key: string | null
          daily_enabled: boolean | null
          deleted_at: string | null
          delivery_fee: number | null
          delivery_fee_type: string
          delivery_instructions: string | null
          delivery_radius_miles: number | null
          deposit_amount: number | null
          description: string
          featured_at: string | null
          featured_enabled: boolean | null
          featured_expires_at: string | null
          featured_source: string | null
          freight_category: string | null
          freight_payer: string | null
          fuel_type: string | null
          fulfillment_type: Database["public"]["Enums"]["fulfillment_type"]
          guest_draft_token: string | null
          has_lien: string | null
          height_inches: number | null
          highlights: string[] | null
          hitch_ball_size: string | null
          host_id: string | null
          hourly_enabled: boolean | null
          hourly_schedule: Json | null
          hourly_special_pricing: Json | null
          hours_of_access: string | null
          id: string
          image_urls: string[] | null
          included_items: string | null
          instant_book: boolean | null
          kitchen_build_year: number | null
          kitchen_build_year_unknown: boolean
          known_problems: NonNullable<Json>
          latitude: number | null
          legacy_pickup_contact_text: string | null
          length_inches: number | null
          location_notes: string | null
          longitude: number | null
          make: string | null
          max_hours: number | null
          mileage: number | null
          min_hours: number | null
          min_notice_hours: number | null
          min_offer_amount: number | null
          mode: Database["public"]["Enums"]["listing_mode"]
          model: string | null
          moderation_status: string
          no_known_problems: boolean
          operating_hours_end: string | null
          operating_hours_start: string | null
          operational_status: string | null
          pending_featured_payment: Json | null
          photos_exclusions_answered: boolean
          photos_exclusions_note: string | null
          pickup_instructions: string | null
          pickup_location_text: string | null
          postal_code: string | null
          price_daily: number | null
          price_hourly: number | null
          price_monthly: number | null
          price_negotiable: boolean
          price_sale: number | null
          price_weekly: number | null
          proof_notary_enabled: boolean | null
          published_at: string | null
          rental_buffer_days: number | null
          rental_min_days: number | null
          renter_provides_tow_vehicle: boolean | null
          return_instructions: string | null
          slot_names: string[] | null
          source_listing_id: string | null
          space_sqft: number | null
          state: string | null
          status: Database["public"]["Enums"]["listing_status"]
          subcategory: string | null
          title: string
          title_status: string | null
          total_slots: number | null
          tow_vehicle_requirement: string | null
          trailer_plug_type: string | null
          unlisted: boolean
          updated_at: string
          vendi_session_key: string | null
          vendibook_freight_enabled: boolean | null
          video_urls: string[] | null
          view_count: number | null
          weight_lbs: number | null
          width_inches: number | null
          year_built: number | null
        }
        ComputedFields: never
        Insert: {
          accept_card_payment?: boolean | null
          accept_cash_payment?: boolean | null
          accept_paypal_checkout?: boolean
          accepts_offers?: boolean
          access_instructions?: string | null
          address?: string | null
          amenities?: string[] | null
          available_from?: string | null
          available_to?: string | null
          boost_history?: NonNullable<Json>
          buffer_time_mins?: number | null
          category: Database["public"]["Enums"]["listing_category"]
          city?: string | null
          condition?: string | null
          coupler_type?: string | null
          cover_image_url?: string | null
          created_at?: string
          creation_session_key?: string | null
          daily_enabled?: boolean | null
          deleted_at?: string | null
          delivery_fee?: number | null
          delivery_fee_type?: string
          delivery_instructions?: string | null
          delivery_radius_miles?: number | null
          deposit_amount?: number | null
          description: string
          featured_at?: string | null
          featured_enabled?: boolean | null
          featured_expires_at?: string | null
          featured_source?: string | null
          freight_category?: string | null
          freight_payer?: string | null
          fuel_type?: string | null
          fulfillment_type: Database["public"]["Enums"]["fulfillment_type"]
          guest_draft_token?: string | null
          has_lien?: string | null
          height_inches?: number | null
          highlights?: string[] | null
          hitch_ball_size?: string | null
          host_id?: string | null
          hourly_enabled?: boolean | null
          hourly_schedule?: Json | null
          hourly_special_pricing?: Json | null
          hours_of_access?: string | null
          id?: string
          image_urls?: string[] | null
          included_items?: string | null
          instant_book?: boolean | null
          kitchen_build_year?: number | null
          kitchen_build_year_unknown?: boolean
          known_problems?: NonNullable<Json>
          latitude?: number | null
          legacy_pickup_contact_text?: string | null
          length_inches?: number | null
          location_notes?: string | null
          longitude?: number | null
          make?: string | null
          max_hours?: number | null
          mileage?: number | null
          min_hours?: number | null
          min_notice_hours?: number | null
          min_offer_amount?: number | null
          mode: Database["public"]["Enums"]["listing_mode"]
          model?: string | null
          moderation_status?: string
          no_known_problems?: boolean
          operating_hours_end?: string | null
          operating_hours_start?: string | null
          operational_status?: string | null
          pending_featured_payment?: Json | null
          photos_exclusions_answered?: boolean
          photos_exclusions_note?: string | null
          pickup_instructions?: string | null
          pickup_location_text?: string | null
          postal_code?: string | null
          price_daily?: number | null
          price_hourly?: number | null
          price_monthly?: number | null
          price_negotiable?: boolean
          price_sale?: number | null
          price_weekly?: number | null
          proof_notary_enabled?: boolean | null
          published_at?: string | null
          rental_buffer_days?: number | null
          rental_min_days?: number | null
          renter_provides_tow_vehicle?: boolean | null
          return_instructions?: string | null
          slot_names?: string[] | null
          source_listing_id?: string | null
          space_sqft?: number | null
          state?: string | null
          status?: Database["public"]["Enums"]["listing_status"]
          subcategory?: string | null
          title: string
          title_status?: string | null
          total_slots?: number | null
          tow_vehicle_requirement?: string | null
          trailer_plug_type?: string | null
          unlisted?: boolean
          updated_at?: string
          vendi_session_key?: string | null
          vendibook_freight_enabled?: boolean | null
          video_urls?: string[] | null
          view_count?: number | null
          weight_lbs?: number | null
          width_inches?: number | null
          year_built?: number | null
        }
        Update: {
          accept_card_payment?: boolean | null
          accept_cash_payment?: boolean | null
          accept_paypal_checkout?: boolean
          accepts_offers?: boolean
          access_instructions?: string | null
          address?: string | null
          amenities?: string[] | null
          available_from?: string | null
          available_to?: string | null
          boost_history?: NonNullable<Json>
          buffer_time_mins?: number | null
          category?: Database["public"]["Enums"]["listing_category"]
          city?: string | null
          condition?: string | null
          coupler_type?: string | null
          cover_image_url?: string | null
          created_at?: string
          creation_session_key?: string | null
          daily_enabled?: boolean | null
          deleted_at?: string | null
          delivery_fee?: number | null
          delivery_fee_type?: string
          delivery_instructions?: string | null
          delivery_radius_miles?: number | null
          deposit_amount?: number | null
          description?: string
          featured_at?: string | null
          featured_enabled?: boolean | null
          featured_expires_at?: string | null
          featured_source?: string | null
          freight_category?: string | null
          freight_payer?: string | null
          fuel_type?: string | null
          fulfillment_type?: Database["public"]["Enums"]["fulfillment_type"]
          guest_draft_token?: string | null
          has_lien?: string | null
          height_inches?: number | null
          highlights?: string[] | null
          hitch_ball_size?: string | null
          host_id?: string | null
          hourly_enabled?: boolean | null
          hourly_schedule?: Json | null
          hourly_special_pricing?: Json | null
          hours_of_access?: string | null
          id?: string
          image_urls?: string[] | null
          included_items?: string | null
          instant_book?: boolean | null
          kitchen_build_year?: number | null
          kitchen_build_year_unknown?: boolean
          known_problems?: NonNullable<Json>
          latitude?: number | null
          legacy_pickup_contact_text?: string | null
          length_inches?: number | null
          location_notes?: string | null
          longitude?: number | null
          make?: string | null
          max_hours?: number | null
          mileage?: number | null
          min_hours?: number | null
          min_notice_hours?: number | null
          min_offer_amount?: number | null
          mode?: Database["public"]["Enums"]["listing_mode"]
          model?: string | null
          moderation_status?: string
          no_known_problems?: boolean
          operating_hours_end?: string | null
          operating_hours_start?: string | null
          operational_status?: string | null
          pending_featured_payment?: Json | null
          photos_exclusions_answered?: boolean
          photos_exclusions_note?: string | null
          pickup_instructions?: string | null
          pickup_location_text?: string | null
          postal_code?: string | null
          price_daily?: number | null
          price_hourly?: number | null
          price_monthly?: number | null
          price_negotiable?: boolean
          price_sale?: number | null
          price_weekly?: number | null
          proof_notary_enabled?: boolean | null
          published_at?: string | null
          rental_buffer_days?: number | null
          rental_min_days?: number | null
          renter_provides_tow_vehicle?: boolean | null
          return_instructions?: string | null
          slot_names?: string[] | null
          source_listing_id?: string | null
          space_sqft?: number | null
          state?: string | null
          status?: Database["public"]["Enums"]["listing_status"]
          subcategory?: string | null
          title?: string
          title_status?: string | null
          total_slots?: number | null
          tow_vehicle_requirement?: string | null
          trailer_plug_type?: string | null
          unlisted?: boolean
          updated_at?: string
          vendi_session_key?: string | null
          vendibook_freight_enabled?: boolean | null
          video_urls?: string[] | null
          view_count?: number | null
          weight_lbs?: number | null
          width_inches?: number | null
          year_built?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "listings_source_listing_id_fkey"
            columns: ["source_listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_source_listing_id_fkey"
            columns: ["source_listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      managed_inquiries: {
        Row: {
          access_sent_at: string
          closed_at: string | null
          created_at: string
          email: string
          guest_name: string
          guest_reply_key: string
          host_id: string
          id: string
          ip_hash: string
          last_activity_at: string
          listing_id: string
          released_at: string | null
          request_key: string
          seller_reply_key: string
          source_lead_id: string | null
          token_expires_at: string
          token_hash: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          access_sent_at?: string
          closed_at?: string | null
          created_at?: string
          email: string
          guest_name: string
          guest_reply_key?: string
          host_id: string
          id?: string
          ip_hash: string
          last_activity_at?: string
          listing_id: string
          released_at?: string | null
          request_key: string
          seller_reply_key?: string
          source_lead_id?: string | null
          token_expires_at: string
          token_hash: string
          verified_at?: string | null
        }
        Update: {
          access_sent_at?: string
          closed_at?: string | null
          created_at?: string
          email?: string
          guest_name?: string
          guest_reply_key?: string
          host_id?: string
          id?: string
          ip_hash?: string
          last_activity_at?: string
          listing_id?: string
          released_at?: string | null
          request_key?: string
          seller_reply_key?: string
          source_lead_id?: string | null
          token_expires_at?: string
          token_hash?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "managed_inquiries_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "managed_inquiries_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "managed_inquiries_source_lead_id_fkey"
            columns: ["source_lead_id"]
            isOneToOne: true
            referencedRelation: "listing_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      managed_inquiry_messages: {
        Row: {
          body: string
          created_at: string
          held: boolean
          hold_reason: string | null
          id: string
          inquiry_id: string
          provider_email_id: string | null
          recipient_role: string | null
          released_body: string | null
          request_key: string
          review_label: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          send_started_at: string | null
          sender_id: string | null
          sender_role: string
          sent_at: string | null
          source_email_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          held?: boolean
          hold_reason?: string | null
          id?: string
          inquiry_id: string
          provider_email_id?: string | null
          recipient_role?: string | null
          released_body?: string | null
          request_key: string
          review_label?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          send_started_at?: string | null
          sender_id?: string | null
          sender_role: string
          sent_at?: string | null
          source_email_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          held?: boolean
          hold_reason?: string | null
          id?: string
          inquiry_id?: string
          provider_email_id?: string | null
          recipient_role?: string | null
          released_body?: string | null
          request_key?: string
          review_label?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          send_started_at?: string | null
          sender_id?: string | null
          sender_role?: string
          sent_at?: string | null
          source_email_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "managed_inquiry_messages_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "managed_inquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_update_preferences: {
        Row: {
          confirmed_at: string
          email: string
          email_status: string
          name: string
          phone_e164: string | null
          request_id: string
          role: string
          sms_status: string
          sms_verified_at: string | null
          topics: string[]
          updated_at: string
          user_id: string | null
          zip: string
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string
          email: string
          email_status?: string
          name: string
          phone_e164?: string | null
          request_id: string
          role: string
          sms_status?: string
          sms_verified_at?: string | null
          topics: string[]
          updated_at?: string
          user_id?: string | null
          zip: string
        }
        Update: {
          confirmed_at?: string
          email?: string
          email_status?: string
          name?: string
          phone_e164?: string | null
          request_id?: string
          role?: string
          sms_status?: string
          sms_verified_at?: string | null
          topics?: string[]
          updated_at?: string
          user_id?: string | null
          zip?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_update_preferences_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "marketplace_update_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_update_rate_limits: {
        Row: {
          bucket: string
          hits: number
          resets_at: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          hits: number
          resets_at: string
        }
        Update: {
          bucket?: string
          hits?: number
          resets_at?: string
        }
        Relationships: []
      }
      marketplace_update_requests: {
        Row: {
          code_attempts: number
          code_delivered: boolean
          code_expires_at: string | null
          code_hash: string | null
          code_sent_at: string | null
          confirmed_at: string | null
          consent_version: string
          created_at: string
          email: string
          expires_at: string
          id: string
          ip_hash: string
          name: string
          phone_e164: string | null
          role: string
          sms_consent: boolean
          sms_disclosure: string | null
          source: string
          token_hash: string
          topics: string[]
          user_agent: string | null
          user_id: string | null
          zip: string
        }
        ComputedFields: never
        Insert: {
          code_attempts?: number
          code_delivered?: boolean
          code_expires_at?: string | null
          code_hash?: string | null
          code_sent_at?: string | null
          confirmed_at?: string | null
          consent_version: string
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          ip_hash: string
          name?: string
          phone_e164?: string | null
          role: string
          sms_consent?: boolean
          sms_disclosure?: string | null
          source: string
          token_hash: string
          topics: string[]
          user_agent?: string | null
          user_id?: string | null
          zip: string
        }
        Update: {
          code_attempts?: number
          code_delivered?: boolean
          code_expires_at?: string | null
          code_hash?: string | null
          code_sent_at?: string | null
          confirmed_at?: string | null
          consent_version?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          ip_hash?: string
          name?: string
          phone_e164?: string | null
          role?: string
          sms_consent?: boolean
          sms_disclosure?: string | null
          source?: string
          token_hash?: string
          topics?: string[]
          user_agent?: string | null
          user_id?: string | null
          zip?: string
        }
        Relationships: []
      }
      message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "conversation_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_safety_events: {
        Row: {
          created_at: string
          evidence: NonNullable<Json>
          id: string
          reason: string
          reporter_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          thread_id: string
          thread_kind: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evidence?: NonNullable<Json>
          id?: string
          reason: string
          reporter_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          thread_id: string
          thread_kind: string
          user_id: string
        }
        Update: {
          created_at?: string
          evidence?: NonNullable<Json>
          id?: string
          reason?: string
          reporter_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          thread_id?: string
          thread_kind?: string
          user_id?: string
        }
        Relationships: []
      }
      message_sending_holds: {
        Row: {
          created_at: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          reason: string
          user_id: string
        }
        Update: {
          created_at?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      message_user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: []
      }
      meta_muse_audit: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          draft_id: string | null
          id: string
          lead_id: string
          revision: number | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          draft_id?: string | null
          id?: string
          lead_id: string
          revision?: number | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          draft_id?: string | null
          id?: string
          lead_id?: string
          revision?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "meta_muse_audit_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "meta_muse_drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_muse_audit_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "meta_muse_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_muse_drafts: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          body: string
          created_at: string
          generator: string
          id: string
          lead_id: string
          lead_revision: number
          listing_ids: string[]
          revision: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          body: string
          created_at?: string
          generator: string
          id?: string
          lead_id: string
          lead_revision: number
          listing_ids?: string[]
          revision?: number
          status?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          body?: string
          created_at?: string
          generator?: string
          id?: string
          lead_id?: string
          lead_revision?: number
          listing_ids?: string[]
          revision?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_muse_drafts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "meta_muse_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_muse_leads: {
        Row: {
          budget_max: number | null
          category: string | null
          city: string | null
          consent_evidence: string
          contact: string
          contact_allowed: boolean
          contact_channel: string
          created_at: string
          created_by: string
          do_not_contact: boolean
          end_date: string | null
          id: string
          intent: string
          name: string
          next_follow_up: string | null
          notes: string
          provenance: string
          revision: number
          source_kind: string
          stage: string
          start_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget_max?: number | null
          category?: string | null
          city?: string | null
          consent_evidence?: string
          contact?: string
          contact_allowed?: boolean
          contact_channel?: string
          created_at?: string
          created_by: string
          do_not_contact?: boolean
          end_date?: string | null
          id?: string
          intent: string
          name: string
          next_follow_up?: string | null
          notes?: string
          provenance: string
          revision?: number
          source_kind: string
          stage?: string
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          budget_max?: number | null
          category?: string | null
          city?: string | null
          consent_evidence?: string
          contact?: string
          contact_allowed?: boolean
          contact_channel?: string
          created_at?: string
          created_by?: string
          do_not_contact?: boolean
          end_date?: string | null
          id?: string
          intent?: string
          name?: string
          next_follow_up?: string | null
          notes?: string
          provenance?: string
          revision?: number
          source_kind?: string
          stage?: string
          start_date?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      meta_muse_rate_events: {
        Row: {
          actor_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          id?: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      monetization_product_plans: {
        Row: {
          billing_interval: string
          created_at: string
          currency: string
          display_order: number
          environment: string
          external_status: string | null
          id: string
          is_active: boolean
          metadata: NonNullable<Json>
          paypal_plan_id: string | null
          price_cents: number
          product_id: string
          provider: string
          trial_days: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_interval: string
          created_at?: string
          currency?: string
          display_order?: number
          environment?: string
          external_status?: string | null
          id?: string
          is_active?: boolean
          metadata?: NonNullable<Json>
          paypal_plan_id?: string | null
          price_cents: number
          product_id: string
          provider?: string
          trial_days?: number | null
          updated_at?: string
        }
        Update: {
          billing_interval?: string
          created_at?: string
          currency?: string
          display_order?: number
          environment?: string
          external_status?: string | null
          id?: string
          is_active?: boolean
          metadata?: NonNullable<Json>
          paypal_plan_id?: string | null
          price_cents?: number
          product_id?: string
          provider?: string
          trial_days?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "monetization_product_plans_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "monetization_products"
            referencedColumns: ["id"]
          },
        ]
      }
      monetization_products: {
        Row: {
          applicable_listing_types: string[]
          archived_at: string | null
          billing_type: Database["public"]["Enums"]["monetization_billing_type"]
          category: Database["public"]["Enums"]["monetization_product_category"]
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          display_order: number
          duration_days: number | null
          features: NonNullable<Json>
          id: string
          is_active: boolean
          is_taxable: boolean
          member_discount_pct: number
          metadata: NonNullable<Json>
          name: string
          paypal_product_env: string | null
          paypal_product_id: string | null
          price_cents: number
          promo_ends_at: string | null
          promo_price_cents: number | null
          promo_starts_at: string | null
          promo_type: Database["public"]["Enums"]["listing_promo_type"] | null
          refund_policy: string | null
          slug: string
          stripe_price_id: string | null
          stripe_product_id: string | null
          updated_at: string
          upgrade_eligibility: NonNullable<Json>
          visibility: string
        }
        ComputedFields: never
        Insert: {
          applicable_listing_types?: string[]
          archived_at?: string | null
          billing_type?: Database["public"]["Enums"]["monetization_billing_type"]
          category: Database["public"]["Enums"]["monetization_product_category"]
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          display_order?: number
          duration_days?: number | null
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          is_taxable?: boolean
          member_discount_pct?: number
          metadata?: NonNullable<Json>
          name: string
          paypal_product_env?: string | null
          paypal_product_id?: string | null
          price_cents?: number
          promo_ends_at?: string | null
          promo_price_cents?: number | null
          promo_starts_at?: string | null
          promo_type?: Database["public"]["Enums"]["listing_promo_type"] | null
          refund_policy?: string | null
          slug: string
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          updated_at?: string
          upgrade_eligibility?: NonNullable<Json>
          visibility?: string
        }
        Update: {
          applicable_listing_types?: string[]
          archived_at?: string | null
          billing_type?: Database["public"]["Enums"]["monetization_billing_type"]
          category?: Database["public"]["Enums"]["monetization_product_category"]
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          display_order?: number
          duration_days?: number | null
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          is_taxable?: boolean
          member_discount_pct?: number
          metadata?: NonNullable<Json>
          name?: string
          paypal_product_env?: string | null
          paypal_product_id?: string | null
          price_cents?: number
          promo_ends_at?: string | null
          promo_price_cents?: number | null
          promo_starts_at?: string | null
          promo_type?: Database["public"]["Enums"]["listing_promo_type"] | null
          refund_policy?: string | null
          slug?: string
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          updated_at?: string
          upgrade_eligibility?: NonNullable<Json>
          visibility?: string
        }
        Relationships: []
      }
      monetization_purchases: {
        Row: {
          access_ends_at: string | null
          access_starts_at: string | null
          amount_cents: number
          created_at: string
          currency: string
          discount_applied_cents: number
          discount_code_id: string | null
          fulfillment_notes: string | null
          fulfillment_status: string
          guest_email: string | null
          id: string
          idempotency_key: string
          listing_id: string | null
          metadata: NonNullable<Json>
          nudge_sent_at: string | null
          paid_at: string | null
          payment_provider: Database["public"]["Enums"]["payment_provider"]
          product_id: string
          refund_amount_cents: number | null
          refund_status: string | null
          refunded_at: string | null
          square_payment_id: string | null
          status: Database["public"]["Enums"]["monetization_purchase_status"]
          stripe_customer_id: string | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          tax_cents: number
          tax_exemption_id: string | null
          tax_jurisdiction: string | null
          tax_rate_pct: number | null
          tax_source: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          access_ends_at?: string | null
          access_starts_at?: string | null
          amount_cents: number
          created_at?: string
          currency?: string
          discount_applied_cents?: number
          discount_code_id?: string | null
          fulfillment_notes?: string | null
          fulfillment_status?: string
          guest_email?: string | null
          id?: string
          idempotency_key: string
          listing_id?: string | null
          metadata?: NonNullable<Json>
          nudge_sent_at?: string | null
          paid_at?: string | null
          payment_provider?: Database["public"]["Enums"]["payment_provider"]
          product_id: string
          refund_amount_cents?: number | null
          refund_status?: string | null
          refunded_at?: string | null
          square_payment_id?: string | null
          status?: Database["public"]["Enums"]["monetization_purchase_status"]
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          tax_cents?: number
          tax_exemption_id?: string | null
          tax_jurisdiction?: string | null
          tax_rate_pct?: number | null
          tax_source?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          access_ends_at?: string | null
          access_starts_at?: string | null
          amount_cents?: number
          created_at?: string
          currency?: string
          discount_applied_cents?: number
          discount_code_id?: string | null
          fulfillment_notes?: string | null
          fulfillment_status?: string
          guest_email?: string | null
          id?: string
          idempotency_key?: string
          listing_id?: string | null
          metadata?: NonNullable<Json>
          nudge_sent_at?: string | null
          paid_at?: string | null
          payment_provider?: Database["public"]["Enums"]["payment_provider"]
          product_id?: string
          refund_amount_cents?: number | null
          refund_status?: string | null
          refunded_at?: string | null
          square_payment_id?: string | null
          status?: Database["public"]["Enums"]["monetization_purchase_status"]
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          tax_cents?: number
          tax_exemption_id?: string | null
          tax_jurisdiction?: string | null
          tax_rate_pct?: number | null
          tax_source?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_monetization_purchases_discount"
            columns: ["discount_code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monetization_purchases_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monetization_purchases_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monetization_purchases_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "monetization_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monetization_purchases_tax_exemption_id_fkey"
            columns: ["tax_exemption_id"]
            isOneToOne: false
            referencedRelation: "tax_exemptions"
            referencedColumns: ["id"]
          },
        ]
      }
      monetization_refund_events: {
        Row: {
          created_at: string
          currency: string
          id: string
          purchase_id: string
          raw: NonNullable<Json>
          refund_amount_cents: number
          refund_status: string
          stripe_charge_id: string | null
          stripe_event_id: string
          stripe_refund_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          purchase_id: string
          raw?: NonNullable<Json>
          refund_amount_cents: number
          refund_status: string
          stripe_charge_id?: string | null
          stripe_event_id: string
          stripe_refund_id?: string | null
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          purchase_id?: string
          raw?: NonNullable<Json>
          refund_amount_cents?: number
          refund_status?: string
          stripe_charge_id?: string | null
          stripe_event_id?: string
          stripe_refund_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "monetization_refund_events_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_pending_reconciliation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monetization_refund_events_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      native_push_devices: {
        Row: {
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      native_push_jobs: {
        Row: {
          attempts: number
          capability: string
          id: string
          next_attempt_at: string
          notification_id: string
          status: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          capability?: string
          id?: string
          next_attempt_at?: string
          notification_id: string
          status?: string
          token: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          capability?: string
          id?: string
          next_attempt_at?: string
          notification_id?: string
          status?: string
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "native_push_jobs_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "native_push_jobs_token_fkey"
            columns: ["token"]
            isOneToOne: false
            referencedRelation: "native_push_devices"
            referencedColumns: ["token"]
          },
        ]
      }
      newsletter_highlights: {
        Row: {
          campaign_id: string
          created_at: string
          id: string
          item_key: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          id?: string
          item_key: string
          kind: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          id?: string
          item_key?: string
          kind?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string | null
          subscribed_at: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          booking_email: boolean
          booking_inapp: boolean
          booking_request_email: boolean
          booking_request_inapp: boolean
          booking_response_email: boolean
          booking_response_inapp: boolean
          created_at: string
          dispute_email: boolean
          dispute_inapp: boolean
          document_email: boolean
          document_inapp: boolean
          id: string
          message_email: boolean
          message_inapp: boolean
          push_enabled: boolean
          sale_email: boolean
          sale_inapp: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_email?: boolean
          booking_inapp?: boolean
          booking_request_email?: boolean
          booking_request_inapp?: boolean
          booking_response_email?: boolean
          booking_response_inapp?: boolean
          created_at?: string
          dispute_email?: boolean
          dispute_inapp?: boolean
          document_email?: boolean
          document_inapp?: boolean
          id?: string
          message_email?: boolean
          message_inapp?: boolean
          push_enabled?: boolean
          sale_email?: boolean
          sale_inapp?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          booking_email?: boolean
          booking_inapp?: boolean
          booking_request_email?: boolean
          booking_request_inapp?: boolean
          booking_response_email?: boolean
          booking_response_inapp?: boolean
          created_at?: string
          dispute_email?: boolean
          dispute_inapp?: boolean
          document_email?: boolean
          document_inapp?: boolean
          id?: string
          message_email?: boolean
          message_inapp?: boolean
          push_enabled?: boolean
          sale_email?: boolean
          sale_inapp?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          booking_event_key: string | null
          created_at: string
          id: string
          link: string | null
          message: string
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_event_key?: string | null
          created_at?: string
          id?: string
          link?: string | null
          message: string
          read_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          booking_event_key?: string | null
          created_at?: string
          id?: string
          link?: string | null
          message?: string
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      offer_events: {
        Row: {
          actor_id: string | null
          attempts: number
          created_at: string
          delivered_at: string | null
          event_type: string
          last_error: string | null
          lease_token: string | null
          lease_until: string | null
          next_attempt_at: string
          offer_id: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          attempts?: number
          created_at?: string
          delivered_at?: string | null
          event_type: string
          last_error?: string | null
          lease_token?: string | null
          lease_until?: string | null
          next_attempt_at?: string
          offer_id: string
          snapshot: NonNullable<Json>
        }
        Update: {
          actor_id?: string | null
          attempts?: number
          created_at?: string
          delivered_at?: string | null
          event_type?: string
          last_error?: string | null
          lease_token?: string | null
          lease_until?: string | null
          next_attempt_at?: string
          offer_id?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "offer_events_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "offers"
            referencedColumns: ["id"]
          },
        ]
      }
      offer_notification_sends: {
        Row: {
          created_at: string
          event_type: string
          offer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          offer_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          offer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "offer_notification_sends_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "offers"
            referencedColumns: ["id"]
          },
        ]
      }
      offer_terms_acceptances: {
        Row: {
          accepted_at: string
          amount: number
          buyer_id: string
          id: string
          listing_id: string
          offer_id: string
          terms_text: string
          terms_version: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          amount: number
          buyer_id: string
          id?: string
          listing_id: string
          offer_id: string
          terms_text: string
          terms_version: string
        }
        Update: {
          accepted_at?: string
          amount?: number
          buyer_id?: string
          id?: string
          listing_id?: string
          offer_id?: string
          terms_text?: string
          terms_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "offer_terms_acceptances_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: true
            referencedRelation: "offers"
            referencedColumns: ["id"]
          },
        ]
      }
      offers: {
        Row: {
          agreed_amount: number | null
          agreed_at: string | null
          buyer_id: string
          counter_amount: number | null
          counter_expires_at: string | null
          counter_message: string | null
          created_at: string
          expires_at: string | null
          id: string
          listing_id: string
          message: string | null
          offer_amount: number
          responded_at: string | null
          seller_id: string
          seller_response: string | null
          status: string
          terms_version: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agreed_amount?: number | null
          agreed_at?: string | null
          buyer_id: string
          counter_amount?: number | null
          counter_expires_at?: string | null
          counter_message?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          listing_id: string
          message?: string | null
          offer_amount: number
          responded_at?: string | null
          seller_id: string
          seller_response?: string | null
          status?: string
          terms_version?: string | null
          updated_at?: string
        }
        Update: {
          agreed_amount?: number | null
          agreed_at?: string | null
          buyer_id?: string
          counter_amount?: number | null
          counter_expires_at?: string | null
          counter_message?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          listing_id?: string
          message?: string | null
          offer_amount?: number
          responded_at?: string | null
          seller_id?: string
          seller_response?: string | null
          status?: string
          terms_version?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "offers_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offers_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      operations_actions: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          id: string
          result: Json | null
          status: string
          target_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          id: string
          result?: Json | null
          status?: string
          target_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          id?: string
          result?: Json | null
          status?: string
          target_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "operations_actions_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      operations_settings: {
        Row: {
          enabled: boolean
          id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "operations_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orchestration_decisions: {
        Row: {
          chosen_channel: string | null
          created_at: string
          entity_id: string | null
          event_type: string
          id: string
          outcome: NonNullable<Json>
          payload: NonNullable<Json>
          priority: string | null
          rationale: string | null
          suppressed: boolean
          suppression_reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chosen_channel?: string | null
          created_at?: string
          entity_id?: string | null
          event_type: string
          id?: string
          outcome?: NonNullable<Json>
          payload?: NonNullable<Json>
          priority?: string | null
          rationale?: string | null
          suppressed?: boolean
          suppression_reason?: string | null
          user_id: string
        }
        Update: {
          chosen_channel?: string | null
          created_at?: string
          entity_id?: string | null
          event_type?: string
          id?: string
          outcome?: NonNullable<Json>
          payload?: NonNullable<Json>
          priority?: string | null
          rationale?: string | null
          suppressed?: boolean
          suppression_reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      orchestration_rules: {
        Row: {
          audience_filter: NonNullable<Json>
          cooldown_minutes: number
          created_at: string
          default_channel: string
          enabled: boolean
          event_type: string
          id: string
          priority: string
          respect_quiet_hours: boolean
          template_hint: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience_filter?: NonNullable<Json>
          cooldown_minutes?: number
          created_at?: string
          default_channel?: string
          enabled?: boolean
          event_type: string
          id?: string
          priority?: string
          respect_quiet_hours?: boolean
          template_hint?: string | null
          updated_at?: string
        }
        Update: {
          audience_filter?: NonNullable<Json>
          cooldown_minutes?: number
          created_at?: string
          default_channel?: string
          enabled?: boolean
          event_type?: string
          id?: string
          priority?: string
          respect_quiet_hours?: boolean
          template_hint?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      order_timeline_events: {
        Row: {
          actor_role: string | null
          created_at: string
          dedupe_key: string | null
          description: string | null
          event_code: string
          id: string
          metadata: NonNullable<Json>
          payment_record_id: string
          title: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          actor_role?: string | null
          created_at?: string
          dedupe_key?: string | null
          description?: string | null
          event_code: string
          id?: string
          metadata?: NonNullable<Json>
          payment_record_id: string
          title: string
          visibility?: string
        }
        Update: {
          actor_role?: string | null
          created_at?: string
          dedupe_key?: string | null
          description?: string | null
          event_code?: string
          id?: string
          metadata?: NonNullable<Json>
          payment_record_id?: string
          title?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_timeline_events_payment_record_id_fkey"
            columns: ["payment_record_id"]
            isOneToOne: false
            referencedRelation: "payment_records"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_event_usage: {
        Row: {
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      owner_university_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          moderation_reason: string | null
          moderation_status: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          moderation_reason?: string | null
          moderation_status: string
          post_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          moderation_reason?: string | null
          moderation_status?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_university_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "owner_university_memberships"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owner_university_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "owner_university_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_university_memberships: {
        Row: {
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          user_id: string
        }
        Update: {
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_university_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_university_posts: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          moderation_reason: string | null
          moderation_status: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          moderation_reason?: string | null
          moderation_status: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          moderation_reason?: string | null
          moderation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_university_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "owner_university_memberships"
            referencedColumns: ["user_id"]
          },
        ]
      }
      owner_university_usage: {
        Row: {
          daily_write_count: number
          day_start: string
          minute_start: string
          read_count: number
          user_id: string
          write_count: number
        }
        ComputedFields: never
        Insert: {
          daily_write_count?: number
          day_start?: string
          minute_start?: string
          read_count?: number
          user_id: string
          write_count?: number
        }
        Update: {
          daily_write_count?: number
          day_start?: string
          minute_start?: string
          read_count?: number
          user_id?: string
          write_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "owner_university_usage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_leads: {
        Row: {
          admin_notes: string | null
          budget: string | null
          consent_at: string | null
          consent_granted: boolean
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          id: string
          listing_id: string | null
          location: string | null
          notes: string | null
          partner_id: string | null
          service: string
          status: string
          timeline: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          budget?: string | null
          consent_at?: string | null
          consent_granted?: boolean
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          listing_id?: string | null
          location?: string | null
          notes?: string | null
          partner_id?: string | null
          service: string
          status?: string
          timeline?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          budget?: string | null
          consent_at?: string | null
          consent_granted?: boolean
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          listing_id?: string | null
          location?: string | null
          notes?: string | null
          partner_id?: string | null
          service?: string
          status?: string
          timeline?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_leads_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_leads_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_leads_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "service_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_attempts: {
        Row: {
          attempt_number: number
          buyer_id: string | null
          completed_at: string | null
          created_at: string
          failure_category: string | null
          failure_code: string | null
          failure_message_internal: string | null
          failure_message_safe: string | null
          id: string
          idempotency_key: string | null
          payment_record_id: string | null
          provider: Database["public"]["Enums"]["payment_provider"]
          provider_capture_id: string | null
          provider_order_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_number?: number
          buyer_id?: string | null
          completed_at?: string | null
          created_at?: string
          failure_category?: string | null
          failure_code?: string | null
          failure_message_internal?: string | null
          failure_message_safe?: string | null
          id?: string
          idempotency_key?: string | null
          payment_record_id?: string | null
          provider?: Database["public"]["Enums"]["payment_provider"]
          provider_capture_id?: string | null
          provider_order_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempt_number?: number
          buyer_id?: string | null
          completed_at?: string | null
          created_at?: string
          failure_category?: string | null
          failure_code?: string | null
          failure_message_internal?: string | null
          failure_message_safe?: string | null
          id?: string
          idempotency_key?: string | null
          payment_record_id?: string | null
          provider?: Database["public"]["Enums"]["payment_provider"]
          provider_capture_id?: string | null
          provider_order_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_attempts_payment_record_id_fkey"
            columns: ["payment_record_id"]
            isOneToOne: false
            referencedRelation: "payment_records"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          actor_ip: string | null
          actor_role: string | null
          capture_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: NonNullable<Json>
          new_value: Json | null
          old_value: Json | null
          payout_id: string | null
          provider: string | null
          reference: string | null
          refund_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_ip?: string | null
          actor_role?: string | null
          capture_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: NonNullable<Json>
          new_value?: Json | null
          old_value?: Json | null
          payout_id?: string | null
          provider?: string | null
          reference?: string | null
          refund_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_ip?: string | null
          actor_role?: string | null
          capture_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
          new_value?: Json | null
          old_value?: Json | null
          payout_id?: string | null
          provider?: string | null
          reference?: string | null
          refund_id?: string | null
        }
        Relationships: []
      }
      payment_ledger_entries: {
        Row: {
          actor_id: string | null
          amount_cents: number
          created_at: string
          currency: string
          dedupe_key: string | null
          description: string | null
          direction: string
          entry_type: string
          external_reference: string | null
          id: string
          metadata: NonNullable<Json>
          payment_record_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          amount_cents: number
          created_at?: string
          currency?: string
          dedupe_key?: string | null
          description?: string | null
          direction?: string
          entry_type: string
          external_reference?: string | null
          id?: string
          metadata?: NonNullable<Json>
          payment_record_id: string
        }
        Update: {
          actor_id?: string | null
          amount_cents?: number
          created_at?: string
          currency?: string
          dedupe_key?: string | null
          description?: string | null
          direction?: string
          entry_type?: string
          external_reference?: string | null
          id?: string
          metadata?: NonNullable<Json>
          payment_record_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_ledger_entries_payment_record_id_fkey"
            columns: ["payment_record_id"]
            isOneToOne: false
            referencedRelation: "payment_records"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_receipts: {
        Row: {
          attempt_count: number
          created_at: string
          failure_reason: string | null
          id: string
          last_retry_at: string | null
          payment_record_id: string
          provider_message_id: string | null
          recipient_email: string
          sent_at: string | null
          status: string
          template_name: string
          template_version: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          created_at?: string
          failure_reason?: string | null
          id?: string
          last_retry_at?: string | null
          payment_record_id: string
          provider_message_id?: string | null
          recipient_email: string
          sent_at?: string | null
          status?: string
          template_name?: string
          template_version?: string
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          created_at?: string
          failure_reason?: string | null
          id?: string
          last_retry_at?: string | null
          payment_record_id?: string
          provider_message_id?: string | null
          recipient_email?: string
          sent_at?: string | null
          status?: string
          template_name?: string
          template_version?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_receipts_payment_record_id_fkey"
            columns: ["payment_record_id"]
            isOneToOne: false
            referencedRelation: "payment_records"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_records: {
        Row: {
          app_fee_cents: number | null
          authorization_expires_at: string | null
          authorization_honor_expires_at: string | null
          authorization_status: string | null
          authorization_voided_at: string | null
          authorized_at: string | null
          balance_due_at: string | null
          balance_due_cents: number
          billing_address: Json | null
          booking_request_id: string | null
          buyer_email: string | null
          buyer_id: string | null
          captured_amount_cents: number
          captured_at: string | null
          created_at: string
          currency: string
          deposit_cents: number
          discount_cents: number
          dispute_status: string
          fee_breakdown: NonNullable<Json>
          fee_rate_pct: number | null
          gross_amount_cents: number
          id: string
          idempotency_key: string | null
          internal_status: string
          last_error: Json | null
          last_reconciled_at: string | null
          listing_id: string | null
          metadata: NonNullable<Json>
          monetization_purchase_id: string | null
          order_items: Json | null
          payer_email: string | null
          payment_intent: string
          payment_source: string | null
          payment_status: Database["public"]["Enums"]["paypal_payment_status"]
          payment_strategy: string | null
          paypal_authorization_id: string | null
          paypal_capture_id: string | null
          paypal_order_id: string | null
          paypal_payer_id: string | null
          paypal_tracking: Json | null
          platform_fee_cents: number
          pro_discount_cents: number
          pro_fee_applied: boolean
          provider: Database["public"]["Enums"]["payment_provider"]
          reference: string
          refunded_at: string | null
          refunded_cents: number
          sale_transaction_id: string | null
          seller_id: string | null
          seller_proceeds_cents: number
          shipping_address: Json | null
          square_location_id: string | null
          square_merchant_id: string | null
          square_order_id: string | null
          square_payment_id: string | null
          square_receipt_url: string | null
          tax_cents: number
          transaction_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          app_fee_cents?: number | null
          authorization_expires_at?: string | null
          authorization_honor_expires_at?: string | null
          authorization_status?: string | null
          authorization_voided_at?: string | null
          authorized_at?: string | null
          balance_due_at?: string | null
          balance_due_cents?: number
          billing_address?: Json | null
          booking_request_id?: string | null
          buyer_email?: string | null
          buyer_id?: string | null
          captured_amount_cents?: number
          captured_at?: string | null
          created_at?: string
          currency?: string
          deposit_cents?: number
          discount_cents?: number
          dispute_status?: string
          fee_breakdown?: NonNullable<Json>
          fee_rate_pct?: number | null
          gross_amount_cents?: number
          id?: string
          idempotency_key?: string | null
          internal_status?: string
          last_error?: Json | null
          last_reconciled_at?: string | null
          listing_id?: string | null
          metadata?: NonNullable<Json>
          monetization_purchase_id?: string | null
          order_items?: Json | null
          payer_email?: string | null
          payment_intent?: string
          payment_source?: string | null
          payment_status?: Database["public"]["Enums"]["paypal_payment_status"]
          payment_strategy?: string | null
          paypal_authorization_id?: string | null
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          paypal_payer_id?: string | null
          paypal_tracking?: Json | null
          platform_fee_cents?: number
          pro_discount_cents?: number
          pro_fee_applied?: boolean
          provider?: Database["public"]["Enums"]["payment_provider"]
          reference: string
          refunded_at?: string | null
          refunded_cents?: number
          sale_transaction_id?: string | null
          seller_id?: string | null
          seller_proceeds_cents?: number
          shipping_address?: Json | null
          square_location_id?: string | null
          square_merchant_id?: string | null
          square_order_id?: string | null
          square_payment_id?: string | null
          square_receipt_url?: string | null
          tax_cents?: number
          transaction_type: string
          updated_at?: string
        }
        Update: {
          app_fee_cents?: number | null
          authorization_expires_at?: string | null
          authorization_honor_expires_at?: string | null
          authorization_status?: string | null
          authorization_voided_at?: string | null
          authorized_at?: string | null
          balance_due_at?: string | null
          balance_due_cents?: number
          billing_address?: Json | null
          booking_request_id?: string | null
          buyer_email?: string | null
          buyer_id?: string | null
          captured_amount_cents?: number
          captured_at?: string | null
          created_at?: string
          currency?: string
          deposit_cents?: number
          discount_cents?: number
          dispute_status?: string
          fee_breakdown?: NonNullable<Json>
          fee_rate_pct?: number | null
          gross_amount_cents?: number
          id?: string
          idempotency_key?: string | null
          internal_status?: string
          last_error?: Json | null
          last_reconciled_at?: string | null
          listing_id?: string | null
          metadata?: NonNullable<Json>
          monetization_purchase_id?: string | null
          order_items?: Json | null
          payer_email?: string | null
          payment_intent?: string
          payment_source?: string | null
          payment_status?: Database["public"]["Enums"]["paypal_payment_status"]
          payment_strategy?: string | null
          paypal_authorization_id?: string | null
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          paypal_payer_id?: string | null
          paypal_tracking?: Json | null
          platform_fee_cents?: number
          pro_discount_cents?: number
          pro_fee_applied?: boolean
          provider?: Database["public"]["Enums"]["payment_provider"]
          reference?: string
          refunded_at?: string | null
          refunded_cents?: number
          sale_transaction_id?: string | null
          seller_id?: string | null
          seller_proceeds_cents?: number
          shipping_address?: Json | null
          square_location_id?: string | null
          square_merchant_id?: string | null
          square_order_id?: string | null
          square_payment_id?: string | null
          square_receipt_url?: string | null
          tax_cents?: number
          transaction_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_records_booking_request_id_fkey"
            columns: ["booking_request_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_records_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_records_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_records_monetization_purchase_id_fkey"
            columns: ["monetization_purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_pending_reconciliation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_records_monetization_purchase_id_fkey"
            columns: ["monetization_purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_records_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_ach_details: {
        Row: {
          created_at: string
          encrypted_payload: string | null
          encryption_version: string
          id: string
          intake_mode: string
          preference_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encrypted_payload?: string | null
          encryption_version?: string
          id?: string
          intake_mode?: string
          preference_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          encrypted_payload?: string | null
          encryption_version?: string
          id?: string
          intake_mode?: string
          preference_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payout_ach_details_preference_id_fkey"
            columns: ["preference_id"]
            isOneToOne: true
            referencedRelation: "payout_preferences"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_actions: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          external_reference: string | null
          from_status:
            | Database["public"]["Enums"]["seller_payout_status"]
            | null
          id: string
          metadata: NonNullable<Json>
          note: string | null
          payable_id: string | null
          subject_user_id: string | null
          to_status: Database["public"]["Enums"]["seller_payout_status"] | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          external_reference?: string | null
          from_status?:
            | Database["public"]["Enums"]["seller_payout_status"]
            | null
          id?: string
          metadata?: NonNullable<Json>
          note?: string | null
          payable_id?: string | null
          subject_user_id?: string | null
          to_status?: Database["public"]["Enums"]["seller_payout_status"] | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          external_reference?: string | null
          from_status?:
            | Database["public"]["Enums"]["seller_payout_status"]
            | null
          id?: string
          metadata?: NonNullable<Json>
          note?: string | null
          payable_id?: string | null
          subject_user_id?: string | null
          to_status?: Database["public"]["Enums"]["seller_payout_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "payout_actions_payable_id_fkey"
            columns: ["payable_id"]
            isOneToOne: false
            referencedRelation: "seller_payables"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_preferences: {
        Row: {
          ach_account_holder: string | null
          ach_account_last4: string | null
          ach_account_type: string | null
          ach_bank_name: string | null
          ach_routing_last4: string | null
          address_city: string | null
          address_country: string | null
          address_line1: string | null
          address_line2: string | null
          address_postal_code: string | null
          address_region: string | null
          cash_app_cashtag: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          display_label: string | null
          id: string
          masked_destination: string | null
          method: Database["public"]["Enums"]["payout_method"]
          needs_attention_reason: string | null
          payee_first_name: string | null
          payee_last_name: string | null
          paypal_email: string | null
          status: Database["public"]["Enums"]["payout_preference_status"]
          updated_at: string
          user_id: string
          venmo_identifier_type: string | null
          venmo_masked_identifier: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          ach_account_holder?: string | null
          ach_account_last4?: string | null
          ach_account_type?: string | null
          ach_bank_name?: string | null
          ach_routing_last4?: string | null
          address_city?: string | null
          address_country?: string | null
          address_line1?: string | null
          address_line2?: string | null
          address_postal_code?: string | null
          address_region?: string | null
          cash_app_cashtag?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          display_label?: string | null
          id?: string
          masked_destination?: string | null
          method: Database["public"]["Enums"]["payout_method"]
          needs_attention_reason?: string | null
          payee_first_name?: string | null
          payee_last_name?: string | null
          paypal_email?: string | null
          status?: Database["public"]["Enums"]["payout_preference_status"]
          updated_at?: string
          user_id: string
          venmo_identifier_type?: string | null
          venmo_masked_identifier?: string | null
          verified_at?: string | null
        }
        Update: {
          ach_account_holder?: string | null
          ach_account_last4?: string | null
          ach_account_type?: string | null
          ach_bank_name?: string | null
          ach_routing_last4?: string | null
          address_city?: string | null
          address_country?: string | null
          address_line1?: string | null
          address_line2?: string | null
          address_postal_code?: string | null
          address_region?: string | null
          cash_app_cashtag?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          display_label?: string | null
          id?: string
          masked_destination?: string | null
          method?: Database["public"]["Enums"]["payout_method"]
          needs_attention_reason?: string | null
          payee_first_name?: string | null
          payee_last_name?: string | null
          paypal_email?: string | null
          status?: Database["public"]["Enums"]["payout_preference_status"]
          updated_at?: string
          user_id?: string
          venmo_identifier_type?: string | null
          venmo_masked_identifier?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      paypal_api_logs: {
        Row: {
          call_name: string
          created_at: string
          endpoint: string
          environment: string
          id: string
          latency_ms: number | null
          method: string
          order_id: string | null
          paypal_debug_id: string | null
          reference: string | null
          request_body: Json | null
          request_headers: NonNullable<Json>
          response_body: Json | null
          response_status: number | null
          seller_id: string | null
        }
        ComputedFields: never
        Insert: {
          call_name: string
          created_at?: string
          endpoint: string
          environment?: string
          id?: string
          latency_ms?: number | null
          method: string
          order_id?: string | null
          paypal_debug_id?: string | null
          reference?: string | null
          request_body?: Json | null
          request_headers?: NonNullable<Json>
          response_body?: Json | null
          response_status?: number | null
          seller_id?: string | null
        }
        Update: {
          call_name?: string
          created_at?: string
          endpoint?: string
          environment?: string
          id?: string
          latency_ms?: number | null
          method?: string
          order_id?: string | null
          paypal_debug_id?: string | null
          reference?: string | null
          request_body?: Json | null
          request_headers?: NonNullable<Json>
          response_body?: Json | null
          response_status?: number | null
          seller_id?: string | null
        }
        Relationships: []
      }
      paypal_plan_mappings: {
        Row: {
          billing_interval: string
          created_at: string
          currency: string
          environment: string
          id: string
          is_active: boolean
          paypal_plan_id: string | null
          paypal_product_id: string | null
          price_cents: number
          tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_interval?: string
          created_at?: string
          currency?: string
          environment?: string
          id?: string
          is_active?: boolean
          paypal_plan_id?: string | null
          paypal_product_id?: string | null
          price_cents?: number
          tier: string
          updated_at?: string
        }
        Update: {
          billing_interval?: string
          created_at?: string
          currency?: string
          environment?: string
          id?: string
          is_active?: boolean
          paypal_plan_id?: string | null
          paypal_product_id?: string | null
          price_cents?: number
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      paypal_subscriptions: {
        Row: {
          billing_interval: string
          cancelled_at: string | null
          consent_id: string | null
          created_at: string
          currency: string
          expires_at: string | null
          id: string
          last_payment_at: string | null
          last_reconciled_at: string | null
          last_webhook_event_id: string | null
          metadata: NonNullable<Json>
          next_billing_time: string | null
          paypal_plan_id: string
          paypal_product_id: string | null
          paypal_subscriber_id: string | null
          paypal_subscription_id: string
          recurring_amount_cents: number
          start_time: string | null
          status: string
          suspended_at: string | null
          tier: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          billing_interval?: string
          cancelled_at?: string | null
          consent_id?: string | null
          created_at?: string
          currency?: string
          expires_at?: string | null
          id?: string
          last_payment_at?: string | null
          last_reconciled_at?: string | null
          last_webhook_event_id?: string | null
          metadata?: NonNullable<Json>
          next_billing_time?: string | null
          paypal_plan_id: string
          paypal_product_id?: string | null
          paypal_subscriber_id?: string | null
          paypal_subscription_id: string
          recurring_amount_cents?: number
          start_time?: string | null
          status?: string
          suspended_at?: string | null
          tier: string
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_interval?: string
          cancelled_at?: string | null
          consent_id?: string | null
          created_at?: string
          currency?: string
          expires_at?: string | null
          id?: string
          last_payment_at?: string | null
          last_reconciled_at?: string | null
          last_webhook_event_id?: string | null
          metadata?: NonNullable<Json>
          next_billing_time?: string | null
          paypal_plan_id?: string
          paypal_product_id?: string | null
          paypal_subscriber_id?: string | null
          paypal_subscription_id?: string
          recurring_amount_cents?: number
          start_time?: string | null
          status?: string
          suspended_at?: string | null
          tier?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      paypal_webhook_events: {
        Row: {
          event_id: string
          event_type: string
          id: string
          processed: boolean
          processed_at: string | null
          processing_error: string | null
          raw_event: NonNullable<Json>
          received_at: string
          resource_id: string | null
          resource_type: string | null
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          event_type: string
          id?: string
          processed?: boolean
          processed_at?: string | null
          processing_error?: string | null
          raw_event?: NonNullable<Json>
          received_at?: string
          resource_id?: string | null
          resource_type?: string | null
          verification_status?: string
        }
        Update: {
          event_id?: string
          event_type?: string
          id?: string
          processed?: boolean
          processed_at?: string | null
          processing_error?: string | null
          raw_event?: NonNullable<Json>
          received_at?: string
          resource_id?: string | null
          resource_type?: string | null
          verification_status?: string
        }
        Relationships: []
      }
      permit_concierge_requests: {
        Row: {
          admin_notes: string | null
          completed_at: string | null
          created_at: string
          deliverable: NonNullable<Json>
          id: string
          intake: NonNullable<Json>
          purchase_id: string | null
          roadmap_id: string | null
          service_level: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          completed_at?: string | null
          created_at?: string
          deliverable?: NonNullable<Json>
          id?: string
          intake?: NonNullable<Json>
          purchase_id?: string | null
          roadmap_id?: string | null
          service_level?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          completed_at?: string | null
          created_at?: string
          deliverable?: NonNullable<Json>
          id?: string
          intake?: NonNullable<Json>
          purchase_id?: string | null
          roadmap_id?: string | null
          service_level?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "permit_concierge_requests_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_pending_reconciliation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permit_concierge_requests_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permit_concierge_requests_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "saved_permit_roadmaps"
            referencedColumns: ["id"]
          },
        ]
      }
      permit_documents: {
        Row: {
          deleted_at: string | null
          file_name: string
          id: string
          item_key: string
          mime_type: string | null
          roadmap_id: string
          size_bytes: number | null
          storage_path: string
          uploaded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          deleted_at?: string | null
          file_name: string
          id?: string
          item_key: string
          mime_type?: string | null
          roadmap_id: string
          size_bytes?: number | null
          storage_path: string
          uploaded_at?: string
          user_id: string
        }
        Update: {
          deleted_at?: string | null
          file_name?: string
          id?: string
          item_key?: string
          mime_type?: string | null
          roadmap_id?: string
          size_bytes?: number | null
          storage_path?: string
          uploaded_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "permit_documents_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "saved_permit_roadmaps"
            referencedColumns: ["id"]
          },
        ]
      }
      permit_items: {
        Row: {
          archived: boolean
          archived_at: string | null
          archived_reason: string | null
          created_at: string
          expires_on: string | null
          field_updated_at: NonNullable<Json>
          id: string
          issue_date: string | null
          issuing_agency: string | null
          item_key: string
          notes: string | null
          permit_number: string | null
          roadmap_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          archived_at?: string | null
          archived_reason?: string | null
          created_at?: string
          expires_on?: string | null
          field_updated_at?: NonNullable<Json>
          id?: string
          issue_date?: string | null
          issuing_agency?: string | null
          item_key: string
          notes?: string | null
          permit_number?: string | null
          roadmap_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archived?: boolean
          archived_at?: string | null
          archived_reason?: string | null
          created_at?: string
          expires_on?: string | null
          field_updated_at?: NonNullable<Json>
          id?: string
          issue_date?: string | null
          issuing_agency?: string | null
          item_key?: string
          notes?: string | null
          permit_number?: string | null
          roadmap_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "permit_items_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "saved_permit_roadmaps"
            referencedColumns: ["id"]
          },
        ]
      }
      permit_path_grandfathered: {
        Row: {
          created_at: string
          granted_at: string
          note: string | null
          source: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          granted_at?: string
          note?: string | null
          source?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          granted_at?: string
          note?: string | null
          source?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      permit_progress: {
        Row: {
          business_type: string | null
          city: string | null
          completed: NonNullable<Json>
          created_at: string
          id: string
          owned: NonNullable<Json>
          roadmap_key: string
          state_code: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_type?: string | null
          city?: string | null
          completed?: NonNullable<Json>
          created_at?: string
          id?: string
          owned?: NonNullable<Json>
          roadmap_key: string
          state_code: string
          updated_at?: string
          user_id: string
        }
        Update: {
          business_type?: string | null
          city?: string | null
          completed?: NonNullable<Json>
          created_at?: string
          id?: string
          owned?: NonNullable<Json>
          roadmap_key?: string
          state_code?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      phone_agent_verifications: {
        Row: {
          attempts: number
          channel: string
          code_hash: string
          conversation_id: string
          created_at: string
          expires_at: string
          id: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          channel: string
          code_hash: string
          conversation_id: string
          created_at?: string
          expires_at: string
          id?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          attempts?: number
          channel?: string
          code_hash?: string
          conversation_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      pricepilot_market_comparables: {
        Row: {
          asset_category: string
          captured_at: string
          city: string | null
          claimed_sale_price: number | null
          created_at: string
          displayed_price: number | null
          evidence_confidence: number | null
          extraction_confidence: number | null
          id: string
          length_ft: number | null
          make: string | null
          model: string | null
          normalized_features: NonNullable<Json>
          observed_status: string
          previous_displayed_price: number | null
          quality_flags: NonNullable<Json>
          raw_text: string | null
          source: string
          source_listing_id: string | null
          source_title: string
          source_url: string | null
          state: string | null
          transaction_price_verified: boolean
          updated_at: string
          usable_for_valuation: boolean
          valuation_mode: string
          verified_transaction_price: number | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          asset_category?: string
          captured_at?: string
          city?: string | null
          claimed_sale_price?: number | null
          created_at?: string
          displayed_price?: number | null
          evidence_confidence?: number | null
          extraction_confidence?: number | null
          id?: string
          length_ft?: number | null
          make?: string | null
          model?: string | null
          normalized_features?: NonNullable<Json>
          observed_status?: string
          previous_displayed_price?: number | null
          quality_flags?: NonNullable<Json>
          raw_text?: string | null
          source: string
          source_listing_id?: string | null
          source_title: string
          source_url?: string | null
          state?: string | null
          transaction_price_verified?: boolean
          updated_at?: string
          usable_for_valuation?: boolean
          valuation_mode?: string
          verified_transaction_price?: number | null
          year?: number | null
        }
        Update: {
          asset_category?: string
          captured_at?: string
          city?: string | null
          claimed_sale_price?: number | null
          created_at?: string
          displayed_price?: number | null
          evidence_confidence?: number | null
          extraction_confidence?: number | null
          id?: string
          length_ft?: number | null
          make?: string | null
          model?: string | null
          normalized_features?: NonNullable<Json>
          observed_status?: string
          previous_displayed_price?: number | null
          quality_flags?: NonNullable<Json>
          raw_text?: string | null
          source?: string
          source_listing_id?: string | null
          source_title?: string
          source_url?: string | null
          state?: string | null
          transaction_price_verified?: boolean
          updated_at?: string
          usable_for_valuation?: boolean
          valuation_mode?: string
          verified_transaction_price?: number | null
          year?: number | null
        }
        Relationships: []
      }
      pro_boost_credits: {
        Row: {
          created_at: string
          id: string
          listing_id: string | null
          metadata: NonNullable<Json>
          paypal_subscription_id: string | null
          period_end: string
          period_start: string
          purchase_id: string | null
          source: string
          status: string
          subscription_id: string | null
          updated_at: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing_id?: string | null
          metadata?: NonNullable<Json>
          paypal_subscription_id?: string | null
          period_end: string
          period_start: string
          purchase_id?: string | null
          source?: string
          status?: string
          subscription_id?: string | null
          updated_at?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string | null
          metadata?: NonNullable<Json>
          paypal_subscription_id?: string | null
          period_end?: string
          period_start?: string
          purchase_id?: string | null
          source?: string
          status?: string
          subscription_id?: string | null
          updated_at?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pro_boost_credits_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_boost_credits_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_boost_credits_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_pending_reconciliation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pro_boost_credits_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_suspended: boolean
          address1: string | null
          address2: string | null
          ai_writing_sample_used_at: string | null
          avatar_url: string | null
          bio: string | null
          business_name: string | null
          city: string | null
          created_at: string
          display_name: string | null
          draft_nudge_sent_at: string | null
          email: string | null
          first_name: string | null
          full_name: string | null
          grandfathered_listings: boolean
          header_image_url: string | null
          id: string
          identity_verified: boolean | null
          identity_verified_at: string | null
          last_active_at: string | null
          last_name: string | null
          legal_first_name: string | null
          legal_last_name: string | null
          membership_panel_dismissed_at: string | null
          name_parts_confirmed: boolean
          onboarded_at: string | null
          payments_transition_ack_at: string | null
          paypal_payout_email: string | null
          paypal_payout_updated_at: string | null
          paypal_payout_verified_at: string | null
          phone_number: string | null
          pinned_listing_id: string | null
          public_city: string | null
          public_state: string | null
          quiet_hours_end: string | null
          quiet_hours_start: string | null
          quiet_hours_timezone: string | null
          referral_suspended: boolean
          referral_terms_version_accepted: string | null
          referral_w9_collected: boolean
          referral_ytd_earnings: number
          shop_policies: Json | null
          show_full_name: boolean
          show_listings_count: boolean
          show_member_since: boolean
          show_public_location: boolean
          show_verified_badge: boolean
          state: string | null
          stripe_account_id: string | null
          stripe_identity_session_id: string | null
          stripe_nudge_sent_at: string | null
          stripe_onboarding_complete: boolean | null
          stripe_onboarding_started_at: string | null
          updated_at: string
          username: string | null
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          account_suspended?: boolean
          address1?: string | null
          address2?: string | null
          ai_writing_sample_used_at?: string | null
          avatar_url?: string | null
          bio?: string | null
          business_name?: string | null
          city?: string | null
          created_at?: string
          display_name?: string | null
          draft_nudge_sent_at?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          grandfathered_listings?: boolean
          header_image_url?: string | null
          id: string
          identity_verified?: boolean | null
          identity_verified_at?: string | null
          last_active_at?: string | null
          last_name?: string | null
          legal_first_name?: string | null
          legal_last_name?: string | null
          membership_panel_dismissed_at?: string | null
          name_parts_confirmed?: boolean
          onboarded_at?: string | null
          payments_transition_ack_at?: string | null
          paypal_payout_email?: string | null
          paypal_payout_updated_at?: string | null
          paypal_payout_verified_at?: string | null
          phone_number?: string | null
          pinned_listing_id?: string | null
          public_city?: string | null
          public_state?: string | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          quiet_hours_timezone?: string | null
          referral_suspended?: boolean
          referral_terms_version_accepted?: string | null
          referral_w9_collected?: boolean
          referral_ytd_earnings?: number
          shop_policies?: Json | null
          show_full_name?: boolean
          show_listings_count?: boolean
          show_member_since?: boolean
          show_public_location?: boolean
          show_verified_badge?: boolean
          state?: string | null
          stripe_account_id?: string | null
          stripe_identity_session_id?: string | null
          stripe_nudge_sent_at?: string | null
          stripe_onboarding_complete?: boolean | null
          stripe_onboarding_started_at?: string | null
          updated_at?: string
          username?: string | null
          zip_code?: string | null
        }
        Update: {
          account_suspended?: boolean
          address1?: string | null
          address2?: string | null
          ai_writing_sample_used_at?: string | null
          avatar_url?: string | null
          bio?: string | null
          business_name?: string | null
          city?: string | null
          created_at?: string
          display_name?: string | null
          draft_nudge_sent_at?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          grandfathered_listings?: boolean
          header_image_url?: string | null
          id?: string
          identity_verified?: boolean | null
          identity_verified_at?: string | null
          last_active_at?: string | null
          last_name?: string | null
          legal_first_name?: string | null
          legal_last_name?: string | null
          membership_panel_dismissed_at?: string | null
          name_parts_confirmed?: boolean
          onboarded_at?: string | null
          payments_transition_ack_at?: string | null
          paypal_payout_email?: string | null
          paypal_payout_updated_at?: string | null
          paypal_payout_verified_at?: string | null
          phone_number?: string | null
          pinned_listing_id?: string | null
          public_city?: string | null
          public_state?: string | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          quiet_hours_timezone?: string | null
          referral_suspended?: boolean
          referral_terms_version_accepted?: string | null
          referral_w9_collected?: boolean
          referral_ytd_earnings?: number
          shop_policies?: Json | null
          show_full_name?: boolean
          show_listings_count?: boolean
          show_member_since?: boolean
          show_public_location?: boolean
          show_verified_badge?: boolean
          state?: string | null
          stripe_account_id?: string | null
          stripe_identity_session_id?: string | null
          stripe_nudge_sent_at?: string | null
          stripe_onboarding_complete?: boolean | null
          stripe_onboarding_started_at?: string | null
          updated_at?: string
          username?: string | null
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_pinned_listing_id_fkey"
            columns: ["pinned_listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_pinned_listing_id_fkey"
            columns: ["pinned_listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      promo_code_uses: {
        Row: {
          booking_request_id: string | null
          code: string | null
          completed_at: string | null
          credit_cents: number | null
          discount_applied: number
          eligible_base_cents: number | null
          gross_cents: number | null
          id: string
          listing_id: string | null
          partner_name: string | null
          payment_record_id: string | null
          platform_fee_cents: number | null
          promo_code_id: string
          redemption_kind: string | null
          refunded_at: string | null
          refunded_cents: number
          released_at: string | null
          sale_transaction_id: string | null
          status: string
          transaction_id: string | null
          updated_at: string
          used_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_request_id?: string | null
          code?: string | null
          completed_at?: string | null
          credit_cents?: number | null
          discount_applied: number
          eligible_base_cents?: number | null
          gross_cents?: number | null
          id?: string
          listing_id?: string | null
          partner_name?: string | null
          payment_record_id?: string | null
          platform_fee_cents?: number | null
          promo_code_id: string
          redemption_kind?: string | null
          refunded_at?: string | null
          refunded_cents?: number
          released_at?: string | null
          sale_transaction_id?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string
          used_at?: string
          user_id: string
        }
        Update: {
          booking_request_id?: string | null
          code?: string | null
          completed_at?: string | null
          credit_cents?: number | null
          discount_applied?: number
          eligible_base_cents?: number | null
          gross_cents?: number | null
          id?: string
          listing_id?: string | null
          partner_name?: string | null
          payment_record_id?: string | null
          platform_fee_cents?: number | null
          promo_code_id?: string
          redemption_kind?: string | null
          refunded_at?: string | null
          refunded_cents?: number
          released_at?: string | null
          sale_transaction_id?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string
          used_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promo_code_uses_booking_request_id_fkey"
            columns: ["booking_request_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promo_code_uses_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promo_code_uses_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promo_code_uses_payment_record_id_fkey"
            columns: ["payment_record_id"]
            isOneToOne: false
            referencedRelation: "payment_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promo_code_uses_promo_code_id_fkey"
            columns: ["promo_code_id"]
            isOneToOne: false
            referencedRelation: "campus_partner_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promo_code_uses_promo_code_id_fkey"
            columns: ["promo_code_id"]
            isOneToOne: false
            referencedRelation: "promo_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promo_code_uses_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      promo_codes: {
        Row: {
          academic_year: string | null
          applies_to: string
          code: string
          created_at: string
          current_uses: number
          description: string | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          min_purchase_amount: number | null
          normalized_code: string | null
          partner_name: string | null
          partner_state: string | null
          program: string
          purchase_credit_cents: number | null
          purchase_min_cents: number | null
          purchase_uses_per_user: number | null
          rental_cap_cents: number | null
          rental_percent: number | null
          rental_uses_per_user: number | null
          starts_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string | null
          applies_to?: string
          code: string
          created_at?: string
          current_uses?: number
          description?: string | null
          discount_type: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          min_purchase_amount?: number | null
          normalized_code?: never
          partner_name?: string | null
          partner_state?: string | null
          program?: string
          purchase_credit_cents?: number | null
          purchase_min_cents?: number | null
          purchase_uses_per_user?: number | null
          rental_cap_cents?: number | null
          rental_percent?: number | null
          rental_uses_per_user?: number | null
          starts_at?: string | null
          updated_at?: string
        }
        Update: {
          academic_year?: string | null
          applies_to?: string
          code?: string
          created_at?: string
          current_uses?: number
          description?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          min_purchase_amount?: number | null
          normalized_code?: never
          partner_name?: string | null
          partner_state?: string | null
          program?: string
          purchase_credit_cents?: number | null
          purchase_min_cents?: number | null
          purchase_uses_per_user?: number | null
          rental_cap_cents?: number | null
          rental_percent?: number | null
          rental_uses_per_user?: number | null
          starts_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      promotion_assets: {
        Row: {
          asset_type: string
          channel: string
          content: NonNullable<Json>
          created_at: string
          host_id: string
          id: string
          is_active: boolean
          listing_id: string
          performance_metrics: Json | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asset_type: string
          channel: string
          content?: NonNullable<Json>
          created_at?: string
          host_id: string
          id?: string
          is_active?: boolean
          listing_id: string
          performance_metrics?: Json | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          asset_type?: string
          channel?: string
          content?: NonNullable<Json>
          created_at?: string
          host_id?: string
          id?: string
          is_active?: boolean
          listing_id?: string
          performance_metrics?: Json | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      promotions: {
        Row: {
          active: boolean
          created_at: string
          draw_at_et: string | null
          end_at_et: string
          entry_deadline_et: string | null
          id: string
          name: string
          rules_json: Json | null
          start_at_et: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          draw_at_et?: string | null
          end_at_et: string
          entry_deadline_et?: string | null
          id?: string
          name: string
          rules_json?: Json | null
          start_at_et: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          draw_at_et?: string | null
          end_at_et?: string
          entry_deadline_et?: string | null
          id?: string
          name?: string
          rules_json?: Json | null
          start_at_et?: string
          updated_at?: string
        }
        Relationships: []
      }
      protected_sale_events: {
        Row: {
          actor_id: string | null
          actor_role: string | null
          created_at: string
          event: string
          id: string
          ip: string | null
          payload: NonNullable<Json>
          protected_sale_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_role?: string | null
          created_at?: string
          event: string
          id?: string
          ip?: string | null
          payload?: NonNullable<Json>
          protected_sale_id: string
        }
        Update: {
          actor_id?: string | null
          actor_role?: string | null
          created_at?: string
          event?: string
          id?: string
          ip?: string | null
          payload?: NonNullable<Json>
          protected_sale_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "protected_sale_events_protected_sale_id_fkey"
            columns: ["protected_sale_id"]
            isOneToOne: false
            referencedRelation: "protected_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      protected_sales: {
        Row: {
          agreement_signed_at: string | null
          agreement_signer_ip: string | null
          agreement_snapshot: Json | null
          balance_authorized_at: string | null
          balance_cents: number
          balance_stripe_payment_intent_id: string | null
          buyer_id: string
          buyer_identity_verified_at: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          created_at: string
          deposit_cents: number
          deposit_paid_at: string | null
          deposit_stripe_session_id: string | null
          funds_released_at: string | null
          handoff_confirmed_by_buyer_at: string | null
          handoff_confirmed_by_seller_at: string | null
          handoff_location: Json | null
          handoff_mode:
            | Database["public"]["Enums"]["protected_sale_handoff_mode"]
            | null
          handoff_scheduled_at: string | null
          id: string
          listing_id: string
          metadata: NonNullable<Json>
          protection_fee_cents: number
          sale_price_cents: number
          sale_transaction_id: string
          seller_id: string
          seller_identity_verified_at: string | null
          status: Database["public"]["Enums"]["protected_sale_status"]
          terms_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agreement_signed_at?: string | null
          agreement_signer_ip?: string | null
          agreement_snapshot?: Json | null
          balance_authorized_at?: string | null
          balance_cents: number
          balance_stripe_payment_intent_id?: string | null
          buyer_id: string
          buyer_identity_verified_at?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          deposit_cents: number
          deposit_paid_at?: string | null
          deposit_stripe_session_id?: string | null
          funds_released_at?: string | null
          handoff_confirmed_by_buyer_at?: string | null
          handoff_confirmed_by_seller_at?: string | null
          handoff_location?: Json | null
          handoff_mode?:
            | Database["public"]["Enums"]["protected_sale_handoff_mode"]
            | null
          handoff_scheduled_at?: string | null
          id?: string
          listing_id: string
          metadata?: NonNullable<Json>
          protection_fee_cents: number
          sale_price_cents: number
          sale_transaction_id: string
          seller_id: string
          seller_identity_verified_at?: string | null
          status?: Database["public"]["Enums"]["protected_sale_status"]
          terms_id?: string | null
          updated_at?: string
        }
        Update: {
          agreement_signed_at?: string | null
          agreement_signer_ip?: string | null
          agreement_snapshot?: Json | null
          balance_authorized_at?: string | null
          balance_cents?: number
          balance_stripe_payment_intent_id?: string | null
          buyer_id?: string
          buyer_identity_verified_at?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          deposit_cents?: number
          deposit_paid_at?: string | null
          deposit_stripe_session_id?: string | null
          funds_released_at?: string | null
          handoff_confirmed_by_buyer_at?: string | null
          handoff_confirmed_by_seller_at?: string | null
          handoff_location?: Json | null
          handoff_mode?:
            | Database["public"]["Enums"]["protected_sale_handoff_mode"]
            | null
          handoff_scheduled_at?: string | null
          id?: string
          listing_id?: string
          metadata?: NonNullable<Json>
          protection_fee_cents?: number
          sale_price_cents?: number
          sale_transaction_id?: string
          seller_id?: string
          seller_identity_verified_at?: string | null
          status?: Database["public"]["Enums"]["protected_sale_status"]
          terms_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "protected_sales_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "protected_sales_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "protected_sales_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: true
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "protected_sales_terms_id_fkey"
            columns: ["terms_id"]
            isOneToOne: false
            referencedRelation: "transaction_terms"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      rate_limit_events: {
        Row: {
          created_at: string
          id: string
          key: string
          scope: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          scope: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          scope?: string
        }
        Relationships: []
      }
      reddit_scheduled_posts: {
        Row: {
          body: string | null
          created_at: string
          created_by: string
          error: string | null
          id: string
          kind: string
          posted_at: string | null
          reddit_post_id: string | null
          reddit_url: string | null
          scheduled_for: string
          status: string
          subreddit: string
          title: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          created_by: string
          error?: string | null
          id?: string
          kind?: string
          posted_at?: string | null
          reddit_post_id?: string | null
          reddit_url?: string | null
          scheduled_for: string
          status?: string
          subreddit?: string
          title: string
          url?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          created_by?: string
          error?: string | null
          id?: string
          kind?: string
          posted_at?: string | null
          reddit_post_id?: string | null
          reddit_url?: string | null
          scheduled_for?: string
          status?: string
          subreddit?: string
          title?: string
          url?: string | null
        }
        Relationships: []
      }
      referral_clicks: {
        Row: {
          code: string
          converted_to_signup: boolean
          cookie_set: boolean
          country: string | null
          created_at: string
          destination_path: string | null
          device_type: string | null
          hashed_ip: string | null
          id: string
          program_type: string | null
          region: string | null
          signup_user_id: string | null
          source_header: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          converted_to_signup?: boolean
          cookie_set?: boolean
          country?: string | null
          created_at?: string
          destination_path?: string | null
          device_type?: string | null
          hashed_ip?: string | null
          id?: string
          program_type?: string | null
          region?: string | null
          signup_user_id?: string | null
          source_header?: string | null
          user_agent?: string | null
        }
        Update: {
          code?: string
          converted_to_signup?: boolean
          cookie_set?: boolean
          country?: string | null
          created_at?: string
          destination_path?: string | null
          device_type?: string | null
          hashed_ip?: string | null
          id?: string
          program_type?: string | null
          region?: string | null
          signup_user_id?: string | null
          source_header?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          get_amount: number
          give_amount: number
          id: string
          is_active: boolean
          total_earned: number
          total_qualified: number
          total_referred: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          get_amount?: number
          give_amount?: number
          id?: string
          is_active?: boolean
          total_earned?: number
          total_qualified?: number
          total_referred?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          get_amount?: number
          give_amount?: number
          id?: string
          is_active?: boolean
          total_earned?: number
          total_qualified?: number
          total_referred?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_fraud_flags: {
        Row: {
          action_type: string | null
          created_at: string
          details: NonNullable<Json>
          flag_type: string
          id: string
          idempotency_key: string | null
          referral_id: string | null
          referrer_id: string | null
          resolution_note: string | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          created_at?: string
          details?: NonNullable<Json>
          flag_type: string
          id?: string
          idempotency_key?: string | null
          referral_id?: string | null
          referrer_id?: string | null
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
        }
        Update: {
          action_type?: string | null
          created_at?: string
          details?: NonNullable<Json>
          flag_type?: string
          id?: string
          idempotency_key?: string | null
          referral_id?: string | null
          referrer_id?: string | null
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_fraud_flags_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_payouts: {
        Row: {
          amount_gross: number
          amount_net: number
          attempted_at: string
          completed_at: string | null
          created_at: string
          failure_reason: string | null
          id: string
          referral_ids: string[]
          referrer_id: string
          status: string
          stripe_fee: number
          stripe_transfer_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_gross: number
          amount_net: number
          attempted_at?: string
          completed_at?: string | null
          created_at?: string
          failure_reason?: string | null
          id?: string
          referral_ids?: string[]
          referrer_id: string
          status?: string
          stripe_fee?: number
          stripe_transfer_id?: string | null
        }
        Update: {
          amount_gross?: number
          amount_net?: number
          attempted_at?: string
          completed_at?: string | null
          created_at?: string
          failure_reason?: string | null
          id?: string
          referral_ids?: string[]
          referrer_id?: string
          status?: string
          stripe_fee?: number
          stripe_transfer_id?: string | null
        }
        Relationships: []
      }
      referral_program_config: {
        Row: {
          hold_days: number
          is_active: boolean
          min_transaction_value: number
          monthly_cap: number | null
          program_type: string
          reward_amount: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          hold_days?: number
          is_active?: boolean
          min_transaction_value?: number
          monthly_cap?: number | null
          program_type: string
          reward_amount: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          hold_days?: number
          is_active?: boolean
          min_transaction_value?: number
          monthly_cap?: number | null
          program_type?: string
          reward_amount?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      referral_status_log: {
        Row: {
          action_type: string | null
          changed_by_source: string
          changed_by_user_id: string | null
          created_at: string
          id: string
          idempotency_key: string | null
          new_status: string
          note: string | null
          old_status: string | null
          referral_id: string
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          changed_by_source?: string
          changed_by_user_id?: string | null
          created_at?: string
          id?: string
          idempotency_key?: string | null
          new_status: string
          note?: string | null
          old_status?: string | null
          referral_id: string
        }
        Update: {
          action_type?: string | null
          changed_by_source?: string
          changed_by_user_id?: string | null
          created_at?: string
          id?: string
          idempotency_key?: string | null
          new_status?: string
          note?: string | null
          old_status?: string | null
          referral_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_status_log_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_terms_acceptance: {
        Row: {
          accepted_at: string
          id: string
          ip_address: string | null
          terms_version: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          id?: string
          ip_address?: string | null
          terms_version: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string
          id?: string
          ip_address?: string | null
          terms_version?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      referral_w9_records: {
        Row: {
          address_city: string | null
          address_line: string | null
          address_state: string | null
          address_zip: string | null
          collected_at: string
          id: string
          storage_path: string | null
          tax_id_last4: string
          taxpayer_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address_city?: string | null
          address_line?: string | null
          address_state?: string | null
          address_zip?: string | null
          collected_at?: string
          id?: string
          storage_path?: string | null
          tax_id_last4: string
          taxpayer_name: string
          user_id: string
        }
        Update: {
          address_city?: string | null
          address_line?: string | null
          address_state?: string | null
          address_zip?: string | null
          collected_at?: string
          id?: string
          storage_path?: string | null
          tax_id_last4?: string
          taxpayer_name?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          admin_notes: string | null
          approved_at: string | null
          approved_by: string | null
          attribution_source: string | null
          code: string
          cookie_attribution_code: string | null
          created_at: string
          id: string
          listing_id: string | null
          listing_published_at: string | null
          manual_attribution_code: string | null
          on_hold_until: string | null
          payout_date: string | null
          pending_review_at: string | null
          program_type: string | null
          qualified_at: string | null
          qualifying_entity_id: string | null
          qualifying_event: string | null
          referred_reward_amount: number | null
          referred_reward_payout_id: string | null
          referred_reward_status: string | null
          referred_user_id: string
          referrer_id: string
          referrer_reward_amount: number | null
          referrer_reward_payout_id: string | null
          referrer_reward_status: string | null
          reward_amount: number | null
          status: string
          supply_first_txn_at: string | null
          transaction_id: string | null
          updated_at: string
          void_reason: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          approved_at?: string | null
          approved_by?: string | null
          attribution_source?: string | null
          code: string
          cookie_attribution_code?: string | null
          created_at?: string
          id?: string
          listing_id?: string | null
          listing_published_at?: string | null
          manual_attribution_code?: string | null
          on_hold_until?: string | null
          payout_date?: string | null
          pending_review_at?: string | null
          program_type?: string | null
          qualified_at?: string | null
          qualifying_entity_id?: string | null
          qualifying_event?: string | null
          referred_reward_amount?: number | null
          referred_reward_payout_id?: string | null
          referred_reward_status?: string | null
          referred_user_id: string
          referrer_id: string
          referrer_reward_amount?: number | null
          referrer_reward_payout_id?: string | null
          referrer_reward_status?: string | null
          reward_amount?: number | null
          status?: string
          supply_first_txn_at?: string | null
          transaction_id?: string | null
          updated_at?: string
          void_reason?: string | null
        }
        Update: {
          admin_notes?: string | null
          approved_at?: string | null
          approved_by?: string | null
          attribution_source?: string | null
          code?: string
          cookie_attribution_code?: string | null
          created_at?: string
          id?: string
          listing_id?: string | null
          listing_published_at?: string | null
          manual_attribution_code?: string | null
          on_hold_until?: string | null
          payout_date?: string | null
          pending_review_at?: string | null
          program_type?: string | null
          qualified_at?: string | null
          qualifying_entity_id?: string | null
          qualifying_event?: string | null
          referred_reward_amount?: number | null
          referred_reward_payout_id?: string | null
          referred_reward_status?: string | null
          referred_user_id?: string
          referrer_id?: string
          referrer_reward_amount?: number | null
          referrer_reward_payout_id?: string | null
          referrer_reward_status?: string | null
          reward_amount?: number | null
          status?: string
          supply_first_txn_at?: string | null
          transaction_id?: string | null
          updated_at?: string
          void_reason?: string | null
        }
        Relationships: []
      }
      removed_spam_conversations: {
        Row: {
          conversation_id: string
          recipient_id: string
          removed_at: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          recipient_id: string
          removed_at?: string
          sender_id: string
        }
        Update: {
          conversation_id?: string
          recipient_id?: string
          removed_at?: string
          sender_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          booking_id: string
          created_at: string
          host_id: string
          id: string
          listing_id: string
          rating: number
          review_text: string | null
          reviewer_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          host_id: string
          id?: string
          listing_id: string
          rating: number
          review_text?: string | null
          reviewer_id: string
          updated_at?: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          host_id?: string
          id?: string
          listing_id?: string
          rating?: number
          review_text?: string | null
          reviewer_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      risk_flags: {
        Row: {
          created_at: string
          description: string | null
          flag_type: string
          id: string
          listing_id: string | null
          metadata: Json | null
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          flag_type: string
          id?: string
          listing_id?: string | null
          metadata?: Json | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          flag_type?: string
          id?: string
          listing_id?: string | null
          metadata?: Json | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "risk_flags_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "risk_flags_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_checkout_drafts: {
        Row: {
          completed_at: string | null
          created_at: string
          email: string
          email_24h_sent_at: string | null
          email_2h_sent_at: string | null
          id: string
          listing_id: string
          request_only: boolean
          resume_path: string | null
          total_price: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          email: string
          email_24h_sent_at?: string | null
          email_2h_sent_at?: string | null
          id?: string
          listing_id: string
          request_only?: boolean
          resume_path?: string | null
          total_price?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          email?: string
          email_24h_sent_at?: string | null
          email_2h_sent_at?: string | null
          id?: string
          listing_id?: string
          request_only?: boolean
          resume_path?: string | null
          total_price?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sale_fulfillment_updates: {
        Row: {
          actor_id: string | null
          actor_role: string | null
          created_at: string
          from_value: string | null
          id: string
          kind: string
          note: string | null
          sale_transaction_id: string
          to_value: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_role?: string | null
          created_at?: string
          from_value?: string | null
          id?: string
          kind: string
          note?: string | null
          sale_transaction_id: string
          to_value?: string | null
        }
        Update: {
          actor_id?: string | null
          actor_role?: string | null
          created_at?: string
          from_value?: string | null
          id?: string
          kind?: string
          note?: string | null
          sale_transaction_id?: string
          to_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sale_fulfillment_updates_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_invoices: {
        Row: {
          admin_note: string | null
          auto_disbursement_at: string | null
          buyer_id: string
          buyer_snapshot: NonNullable<Json>
          currency: string
          delivery_cents: number
          disbursement_status: string
          due_at: string
          equipment_cents: number
          external_invoice_reference: string | null
          external_invoice_url: string | null
          fee_snapshot: NonNullable<Json>
          freight_cents: number
          id: string
          invoice_method: string
          invoice_number: string
          issued_at: string
          listing_id: string
          paid_at: string | null
          payment_recorded_by: string | null
          payment_reference: string | null
          paypal_capture_id: string | null
          release_ready_at: string | null
          release_reference: string | null
          released_at: string | null
          released_by: string | null
          request_id: string
          sale_id: string
          seller_id: string
          seller_snapshot: NonNullable<Json>
          status: string
          tax_cents: number
          tax_snapshot: NonNullable<Json>
          terms_snapshot: NonNullable<Json>
          total_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          auto_disbursement_at?: string | null
          buyer_id: string
          buyer_snapshot: NonNullable<Json>
          currency?: string
          delivery_cents: number
          disbursement_status?: string
          due_at?: string
          equipment_cents: number
          external_invoice_reference?: string | null
          external_invoice_url?: string | null
          fee_snapshot: NonNullable<Json>
          freight_cents: number
          id?: string
          invoice_method?: string
          invoice_number?: string
          issued_at?: string
          listing_id: string
          paid_at?: string | null
          payment_recorded_by?: string | null
          payment_reference?: string | null
          paypal_capture_id?: string | null
          release_ready_at?: string | null
          release_reference?: string | null
          released_at?: string | null
          released_by?: string | null
          request_id: string
          sale_id: string
          seller_id: string
          seller_snapshot: NonNullable<Json>
          status?: string
          tax_cents: number
          tax_snapshot: NonNullable<Json>
          terms_snapshot: NonNullable<Json>
          total_cents: number
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          auto_disbursement_at?: string | null
          buyer_id?: string
          buyer_snapshot?: NonNullable<Json>
          currency?: string
          delivery_cents?: number
          disbursement_status?: string
          due_at?: string
          equipment_cents?: number
          external_invoice_reference?: string | null
          external_invoice_url?: string | null
          fee_snapshot?: NonNullable<Json>
          freight_cents?: number
          id?: string
          invoice_method?: string
          invoice_number?: string
          issued_at?: string
          listing_id?: string
          paid_at?: string | null
          payment_recorded_by?: string | null
          payment_reference?: string | null
          paypal_capture_id?: string | null
          release_ready_at?: string | null
          release_reference?: string | null
          released_at?: string | null
          released_by?: string | null
          request_id?: string
          sale_id?: string
          seller_id?: string
          seller_snapshot?: NonNullable<Json>
          status?: string
          tax_cents?: number
          tax_snapshot?: NonNullable<Json>
          terms_snapshot?: NonNullable<Json>
          total_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_invoices_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_invoices_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_invoices_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "sale_purchase_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_invoices_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: true
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_purchase_requests: {
        Row: {
          accepted_terms: NonNullable<Json>
          acknowledgement: NonNullable<Json>
          approved_at: string | null
          buyer_id: string
          created_at: string
          expires_at: string
          id: string
          listing_id: string
          proposed_terms: Json | null
          revision: number
          sale_id: string
          seller_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_terms: NonNullable<Json>
          acknowledgement: NonNullable<Json>
          approved_at?: string | null
          buyer_id: string
          created_at?: string
          expires_at?: string
          id?: string
          listing_id: string
          proposed_terms?: Json | null
          revision?: number
          sale_id: string
          seller_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          accepted_terms?: NonNullable<Json>
          acknowledgement?: NonNullable<Json>
          approved_at?: string | null
          buyer_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          listing_id?: string
          proposed_terms?: Json | null
          revision?: number
          sale_id?: string
          seller_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_purchase_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_purchase_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_purchase_requests_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: true
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_transaction_status_history: {
        Row: {
          actor: string | null
          actor_kind: string
          created_at: string
          from_status: string | null
          id: string
          idempotency_key: string | null
          metadata: NonNullable<Json>
          reason: string | null
          to_status: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          actor_kind?: string
          created_at?: string
          from_status?: string | null
          id?: string
          idempotency_key?: string | null
          metadata?: NonNullable<Json>
          reason?: string | null
          to_status: string
          transaction_id: string
        }
        Update: {
          actor?: string | null
          actor_kind?: string
          created_at?: string
          from_status?: string | null
          id?: string
          idempotency_key?: string | null
          metadata?: NonNullable<Json>
          reason?: string | null
          to_status?: string
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_transaction_status_history_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_transactions: {
        Row: {
          amount: number
          bill_of_sale_completed_at: string | null
          buyer_address1: string | null
          buyer_address2: string | null
          buyer_city: string | null
          buyer_confirmed_at: string | null
          buyer_email: string | null
          buyer_id: string
          buyer_name: string | null
          buyer_phone: string | null
          buyer_state: string | null
          buyer_zip: string | null
          carrier: string | null
          checkout_session_id: string | null
          created_at: string
          delivered_at: string | null
          delivery_address: string | null
          delivery_fee: number | null
          delivery_instructions: string | null
          estimated_delivery_date: string | null
          estimated_delivery_end: string | null
          fee_locked_at: string | null
          fee_rate_pct: number | null
          freight_checkout_session_id: string | null
          freight_cost: number | null
          freight_paid_at: string | null
          freight_payment_intent_id: string | null
          freight_payment_status: string | null
          fulfillment_type: string | null
          id: string
          invoice_required: boolean
          last_error: Json | null
          legacy_terms_unavailable: boolean
          listing_id: string
          message: string | null
          payment_intent_id: string | null
          payment_provider: Database["public"]["Enums"]["payment_provider"]
          payment_strategy: string | null
          payout_completed_at: string | null
          platform_fee: number
          pro_discount: number
          pro_fee_applied: boolean
          promo_code_id: string | null
          promo_discount: number | null
          referral_code: string | null
          seller_confirmed_at: string | null
          seller_id: string
          seller_payout: number
          shipped_at: string | null
          shipping_notes: string | null
          shipping_status: string | null
          source_offer_id: string | null
          status: string
          tax_amount: number
          tax_jurisdiction: string | null
          tax_rate_pct: number | null
          tax_source: string | null
          terms_id: string | null
          tracking_number: string | null
          tracking_url: string | null
          transfer_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          bill_of_sale_completed_at?: string | null
          buyer_address1?: string | null
          buyer_address2?: string | null
          buyer_city?: string | null
          buyer_confirmed_at?: string | null
          buyer_email?: string | null
          buyer_id: string
          buyer_name?: string | null
          buyer_phone?: string | null
          buyer_state?: string | null
          buyer_zip?: string | null
          carrier?: string | null
          checkout_session_id?: string | null
          created_at?: string
          delivered_at?: string | null
          delivery_address?: string | null
          delivery_fee?: number | null
          delivery_instructions?: string | null
          estimated_delivery_date?: string | null
          estimated_delivery_end?: string | null
          fee_locked_at?: string | null
          fee_rate_pct?: number | null
          freight_checkout_session_id?: string | null
          freight_cost?: number | null
          freight_paid_at?: string | null
          freight_payment_intent_id?: string | null
          freight_payment_status?: string | null
          fulfillment_type?: string | null
          id?: string
          invoice_required?: boolean
          last_error?: Json | null
          legacy_terms_unavailable?: boolean
          listing_id: string
          message?: string | null
          payment_intent_id?: string | null
          payment_provider?: Database["public"]["Enums"]["payment_provider"]
          payment_strategy?: string | null
          payout_completed_at?: string | null
          platform_fee: number
          pro_discount?: number
          pro_fee_applied?: boolean
          promo_code_id?: string | null
          promo_discount?: number | null
          referral_code?: string | null
          seller_confirmed_at?: string | null
          seller_id: string
          seller_payout: number
          shipped_at?: string | null
          shipping_notes?: string | null
          shipping_status?: string | null
          source_offer_id?: string | null
          status?: string
          tax_amount?: number
          tax_jurisdiction?: string | null
          tax_rate_pct?: number | null
          tax_source?: string | null
          terms_id?: string | null
          tracking_number?: string | null
          tracking_url?: string | null
          transfer_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          bill_of_sale_completed_at?: string | null
          buyer_address1?: string | null
          buyer_address2?: string | null
          buyer_city?: string | null
          buyer_confirmed_at?: string | null
          buyer_email?: string | null
          buyer_id?: string
          buyer_name?: string | null
          buyer_phone?: string | null
          buyer_state?: string | null
          buyer_zip?: string | null
          carrier?: string | null
          checkout_session_id?: string | null
          created_at?: string
          delivered_at?: string | null
          delivery_address?: string | null
          delivery_fee?: number | null
          delivery_instructions?: string | null
          estimated_delivery_date?: string | null
          estimated_delivery_end?: string | null
          fee_locked_at?: string | null
          fee_rate_pct?: number | null
          freight_checkout_session_id?: string | null
          freight_cost?: number | null
          freight_paid_at?: string | null
          freight_payment_intent_id?: string | null
          freight_payment_status?: string | null
          fulfillment_type?: string | null
          id?: string
          invoice_required?: boolean
          last_error?: Json | null
          legacy_terms_unavailable?: boolean
          listing_id?: string
          message?: string | null
          payment_intent_id?: string | null
          payment_provider?: Database["public"]["Enums"]["payment_provider"]
          payment_strategy?: string | null
          payout_completed_at?: string | null
          platform_fee?: number
          pro_discount?: number
          pro_fee_applied?: boolean
          promo_code_id?: string | null
          promo_discount?: number | null
          referral_code?: string | null
          seller_confirmed_at?: string | null
          seller_id?: string
          seller_payout?: number
          shipped_at?: string | null
          shipping_notes?: string | null
          shipping_status?: string | null
          source_offer_id?: string | null
          status?: string
          tax_amount?: number
          tax_jurisdiction?: string | null
          tax_rate_pct?: number | null
          tax_source?: string | null
          terms_id?: string | null
          tracking_number?: string | null
          tracking_url?: string | null
          transfer_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_transactions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_transactions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_transactions_promo_code_id_fkey"
            columns: ["promo_code_id"]
            isOneToOne: false
            referencedRelation: "campus_partner_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_transactions_promo_code_id_fkey"
            columns: ["promo_code_id"]
            isOneToOne: false
            referencedRelation: "promo_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_transactions_source_offer_id_fkey"
            columns: ["source_offer_id"]
            isOneToOne: false
            referencedRelation: "offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_transactions_terms_id_fkey"
            columns: ["terms_id"]
            isOneToOne: false
            referencedRelation: "transaction_terms"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_addresses: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          full_address: string
          id: string
          is_default: boolean | null
          label: string
          latitude: number | null
          longitude: number | null
          state: string | null
          street: string | null
          updated_at: string
          user_id: string
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          full_address: string
          id?: string
          is_default?: boolean | null
          label?: string
          latitude?: number | null
          longitude?: number | null
          state?: string | null
          street?: string | null
          updated_at?: string
          user_id: string
          zip_code?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          full_address?: string
          id?: string
          is_default?: boolean | null
          label?: string
          latitude?: number | null
          longitude?: number | null
          state?: string | null
          street?: string | null
          updated_at?: string
          user_id?: string
          zip_code?: string | null
        }
        Relationships: []
      }
      saved_permit_roadmaps: {
        Row: {
          business_type: string | null
          city: string | null
          created_at: string
          deleted_at: string | null
          id: string
          label: string | null
          refreshed_at: string | null
          result_payload: NonNullable<Json>
          roadmap_key: string
          state_code: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_type?: string | null
          city?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          label?: string | null
          refreshed_at?: string | null
          result_payload?: NonNullable<Json>
          roadmap_key: string
          state_code: string
          updated_at?: string
          user_id: string
        }
        Update: {
          business_type?: string | null
          city?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          label?: string | null
          refreshed_at?: string | null
          result_payload?: NonNullable<Json>
          roadmap_key?: string
          state_code?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_searches: {
        Row: {
          amenities: string[] | null
          category: string | null
          created_at: string
          frequency: string | null
          id: string
          instant_book_only: boolean | null
          last_notified_at: string | null
          latitude: number | null
          location_text: string | null
          longitude: number | null
          max_price: number | null
          min_price: number | null
          mode: string | null
          name: string | null
          radius_miles: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amenities?: string[] | null
          category?: string | null
          created_at?: string
          frequency?: string | null
          id?: string
          instant_book_only?: boolean | null
          last_notified_at?: string | null
          latitude?: number | null
          location_text?: string | null
          longitude?: number | null
          max_price?: number | null
          min_price?: number | null
          mode?: string | null
          name?: string | null
          radius_miles?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amenities?: string[] | null
          category?: string | null
          created_at?: string
          frequency?: string | null
          id?: string
          instant_book_only?: boolean | null
          last_notified_at?: string | null
          latitude?: number | null
          location_text?: string | null
          longitude?: number | null
          max_price?: number | null
          min_price?: number | null
          mode?: string | null
          name?: string | null
          radius_miles?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      secure_driver_links: {
        Row: {
          created_at: string
          created_by: string | null
          driver_email: string | null
          driver_name: string | null
          driver_phone: string | null
          expires_at: string
          first_used_at: string | null
          fulfillment_session_id: string
          id: string
          last_used_at: string | null
          revoked_at: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          driver_email?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          expires_at: string
          first_used_at?: string | null
          fulfillment_session_id: string
          id?: string
          last_used_at?: string | null
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          driver_email?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          expires_at?: string
          first_used_at?: string | null
          fulfillment_session_id?: string
          id?: string
          last_used_at?: string | null
          revoked_at?: string | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "secure_driver_links_fulfillment_session_id_fkey"
            columns: ["fulfillment_session_id"]
            isOneToOne: false
            referencedRelation: "fulfillment_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_offer_responses: {
        Row: {
          amount_cents: number
          buyer_label: string
          created_at: string
          decision: string | null
          expires_at: string
          id: string
          listing_id: string
          reminder_email_id: string | null
          reminder_scheduled_at: string | null
          responded_at: string | null
          seller_id: string
          seller_message: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          buyer_label: string
          created_at?: string
          decision?: string | null
          expires_at?: string
          id?: string
          listing_id: string
          reminder_email_id?: string | null
          reminder_scheduled_at?: string | null
          responded_at?: string | null
          seller_id: string
          seller_message?: string | null
          token_hash: string
        }
        Update: {
          amount_cents?: number
          buyer_label?: string
          created_at?: string
          decision?: string | null
          expires_at?: string
          id?: string
          listing_id?: string
          reminder_email_id?: string | null
          reminder_scheduled_at?: string | null
          responded_at?: string | null
          seller_id?: string
          seller_message?: string | null
          token_hash?: string
        }
        Relationships: []
      }
      seller_payables: {
        Row: {
          adjustments_cents: number
          admin_notes: string | null
          agreement_completed_at: string | null
          buyer_id: string | null
          conditions_completed_at: string | null
          conditions_deadline_at: string | null
          created_at: string
          currency: string
          deadline_remaining_seconds: number | null
          dispute_case_id: string | null
          dispute_frozen_at: string | null
          dispute_status: string
          dwolla_transfer_id: string | null
          external_payout_reference: string | null
          failure_reason: string | null
          fee_rate_pct: number | null
          gross_collected_cents: number
          hold_reason: string | null
          id: string
          listing_id: string | null
          net_payout_cents: number
          paid_at: string | null
          payment_record_id: string
          payout_approved_at: string | null
          payout_approved_by: string | null
          payout_completed_at: string | null
          payout_eligible_at: string | null
          payout_idempotency_key: string | null
          payout_method: string
          payout_provider: Database["public"]["Enums"]["payment_provider"]
          platform_fee_cents: number
          pro_discount_cents: number
          pro_fee_applied: boolean
          refunded_cents: number
          release_due_at: string | null
          release_state: string | null
          seller_id: string
          signnow_document_id: string | null
          status: Database["public"]["Enums"]["seller_payout_status"]
          transaction_type: string
          updated_at: string
          verification_status: string
          walkthrough_media_id: string | null
          walkthrough_recorded_at: string | null
        }
        ComputedFields: never
        Insert: {
          adjustments_cents?: number
          admin_notes?: string | null
          agreement_completed_at?: string | null
          buyer_id?: string | null
          conditions_completed_at?: string | null
          conditions_deadline_at?: string | null
          created_at?: string
          currency?: string
          deadline_remaining_seconds?: number | null
          dispute_case_id?: string | null
          dispute_frozen_at?: string | null
          dispute_status?: string
          dwolla_transfer_id?: string | null
          external_payout_reference?: string | null
          failure_reason?: string | null
          fee_rate_pct?: number | null
          gross_collected_cents?: number
          hold_reason?: string | null
          id?: string
          listing_id?: string | null
          net_payout_cents?: number
          paid_at?: string | null
          payment_record_id: string
          payout_approved_at?: string | null
          payout_approved_by?: string | null
          payout_completed_at?: string | null
          payout_eligible_at?: string | null
          payout_idempotency_key?: string | null
          payout_method?: string
          payout_provider?: Database["public"]["Enums"]["payment_provider"]
          platform_fee_cents?: number
          pro_discount_cents?: number
          pro_fee_applied?: boolean
          refunded_cents?: number
          release_due_at?: string | null
          release_state?: string | null
          seller_id: string
          signnow_document_id?: string | null
          status?: Database["public"]["Enums"]["seller_payout_status"]
          transaction_type: string
          updated_at?: string
          verification_status?: string
          walkthrough_media_id?: string | null
          walkthrough_recorded_at?: string | null
        }
        Update: {
          adjustments_cents?: number
          admin_notes?: string | null
          agreement_completed_at?: string | null
          buyer_id?: string | null
          conditions_completed_at?: string | null
          conditions_deadline_at?: string | null
          created_at?: string
          currency?: string
          deadline_remaining_seconds?: number | null
          dispute_case_id?: string | null
          dispute_frozen_at?: string | null
          dispute_status?: string
          dwolla_transfer_id?: string | null
          external_payout_reference?: string | null
          failure_reason?: string | null
          fee_rate_pct?: number | null
          gross_collected_cents?: number
          hold_reason?: string | null
          id?: string
          listing_id?: string | null
          net_payout_cents?: number
          paid_at?: string | null
          payment_record_id?: string
          payout_approved_at?: string | null
          payout_approved_by?: string | null
          payout_completed_at?: string | null
          payout_eligible_at?: string | null
          payout_idempotency_key?: string | null
          payout_method?: string
          payout_provider?: Database["public"]["Enums"]["payment_provider"]
          platform_fee_cents?: number
          pro_discount_cents?: number
          pro_fee_applied?: boolean
          refunded_cents?: number
          release_due_at?: string | null
          release_state?: string | null
          seller_id?: string
          signnow_document_id?: string | null
          status?: Database["public"]["Enums"]["seller_payout_status"]
          transaction_type?: string
          updated_at?: string
          verification_status?: string
          walkthrough_media_id?: string | null
          walkthrough_recorded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seller_payables_dispute_case_id_fkey"
            columns: ["dispute_case_id"]
            isOneToOne: false
            referencedRelation: "dispute_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_payables_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_payables_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_payables_payment_record_id_fkey"
            columns: ["payment_record_id"]
            isOneToOne: true
            referencedRelation: "payment_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_payables_walkthrough_media_id_fkey"
            columns: ["walkthrough_media_id"]
            isOneToOne: false
            referencedRelation: "handoff_media"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_paypal_accounts: {
        Row: {
          acdc_vetting_status: string | null
          action_reasons: string[]
          archived_at: string | null
          capabilities: Json | null
          consent_granted: boolean
          created_at: string
          environment: string
          id: string
          last_status_check_at: string | null
          last_webhook_event_id: string | null
          merchant_id: string | null
          oauth_scopes: string[]
          onboarding_status: string
          payments_receivable: boolean
          paypal_email: string | null
          primary_email_confirmed: boolean
          products: Json | null
          referral_url: string | null
          status_payload: Json | null
          status_source: string | null
          tracking_id: string
          updated_at: string
          user_id: string
          vaulting_status: string | null
        }
        ComputedFields: never
        Insert: {
          acdc_vetting_status?: string | null
          action_reasons?: string[]
          archived_at?: string | null
          capabilities?: Json | null
          consent_granted?: boolean
          created_at?: string
          environment: string
          id?: string
          last_status_check_at?: string | null
          last_webhook_event_id?: string | null
          merchant_id?: string | null
          oauth_scopes?: string[]
          onboarding_status?: string
          payments_receivable?: boolean
          paypal_email?: string | null
          primary_email_confirmed?: boolean
          products?: Json | null
          referral_url?: string | null
          status_payload?: Json | null
          status_source?: string | null
          tracking_id: string
          updated_at?: string
          user_id: string
          vaulting_status?: string | null
        }
        Update: {
          acdc_vetting_status?: string | null
          action_reasons?: string[]
          archived_at?: string | null
          capabilities?: Json | null
          consent_granted?: boolean
          created_at?: string
          environment?: string
          id?: string
          last_status_check_at?: string | null
          last_webhook_event_id?: string | null
          merchant_id?: string | null
          oauth_scopes?: string[]
          onboarding_status?: string
          payments_receivable?: boolean
          paypal_email?: string | null
          primary_email_confirmed?: boolean
          products?: Json | null
          referral_url?: string | null
          status_payload?: Json | null
          status_source?: string | null
          tracking_id?: string
          updated_at?: string
          user_id?: string
          vaulting_status?: string | null
        }
        Relationships: []
      }
      seller_verification_attempts: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          plaid_verification_id: string
          previous_verification_id: string | null
          reason_code: string | null
          request_id: string | null
          shareable_url_issued: boolean
          status: string
          template_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          plaid_verification_id: string
          previous_verification_id?: string | null
          reason_code?: string | null
          request_id?: string | null
          shareable_url_issued?: boolean
          status?: string
          template_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          plaid_verification_id?: string
          previous_verification_id?: string | null
          reason_code?: string | null
          request_id?: string | null
          shareable_url_issued?: boolean
          status?: string
          template_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      seller_verification_events: {
        Row: {
          created_at: string
          event_key: string
          event_type: string | null
          id: string
          outcome: string | null
          processed_at: string
          provider: string
          user_id: string | null
          verification_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_key: string
          event_type?: string | null
          id?: string
          outcome?: string | null
          processed_at?: string
          provider: string
          user_id?: string | null
          verification_id?: string | null
        }
        Update: {
          created_at?: string
          event_key?: string
          event_type?: string | null
          id?: string
          outcome?: string | null
          processed_at?: string
          provider?: string
          user_id?: string | null
          verification_id?: string | null
        }
        Relationships: []
      }
      seller_verification_payments: {
        Row: {
          amount_cents: number
          attempt_verification_id: string | null
          authorized_at: string | null
          captured_at: string | null
          created_at: string
          currency: string
          error_code: string | null
          expires_at: string | null
          id: string
          idempotency_key: string
          paypal_authorization_id: string | null
          paypal_capture_id: string | null
          paypal_order_id: string | null
          paypal_refund_id: string | null
          provider: string
          purpose: string
          reference: string
          refund_reason: string | null
          refunded_at: string | null
          refunded_by: string | null
          state: string
          updated_at: string
          user_id: string
          voided_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          attempt_verification_id?: string | null
          authorized_at?: string | null
          captured_at?: string | null
          created_at?: string
          currency?: string
          error_code?: string | null
          expires_at?: string | null
          id?: string
          idempotency_key: string
          paypal_authorization_id?: string | null
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          paypal_refund_id?: string | null
          provider?: string
          purpose?: string
          reference: string
          refund_reason?: string | null
          refunded_at?: string | null
          refunded_by?: string | null
          state?: string
          updated_at?: string
          user_id: string
          voided_at?: string | null
        }
        Update: {
          amount_cents?: number
          attempt_verification_id?: string | null
          authorized_at?: string | null
          captured_at?: string | null
          created_at?: string
          currency?: string
          error_code?: string | null
          expires_at?: string | null
          id?: string
          idempotency_key?: string
          paypal_authorization_id?: string | null
          paypal_capture_id?: string | null
          paypal_order_id?: string | null
          paypal_refund_id?: string | null
          provider?: string
          purpose?: string
          reference?: string
          refund_reason?: string | null
          refunded_at?: string | null
          refunded_by?: string | null
          state?: string
          updated_at?: string
          user_id?: string
          voided_at?: string | null
        }
        Relationships: []
      }
      seller_verification_terms: {
        Row: {
          accepted_at: string
          created_at: string
          id: string
          ip_address: string | null
          terms_version: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          terms_version: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          terms_version?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      seller_verifications: {
        Row: {
          created_at: string
          current_attempt_id: string | null
          identity_status: string | null
          identity_succeeded_at: string | null
          last_reason_code: string | null
          payment_state: string
          retry_allowance: number
          retry_count: number
          revoked_at: string | null
          revoked_by: string | null
          revoked_reason: string | null
          status: string
          template_id: string | null
          terms_version: string | null
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_attempt_id?: string | null
          identity_status?: string | null
          identity_succeeded_at?: string | null
          last_reason_code?: string | null
          payment_state?: string
          retry_allowance?: number
          retry_count?: number
          revoked_at?: string | null
          revoked_by?: string | null
          revoked_reason?: string | null
          status?: string
          template_id?: string | null
          terms_version?: string | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          current_attempt_id?: string | null
          identity_status?: string | null
          identity_succeeded_at?: string | null
          last_reason_code?: string | null
          payment_state?: string
          retry_allowance?: number
          retry_count?: number
          revoked_at?: string | null
          revoked_by?: string | null
          revoked_reason?: string | null
          status?: string
          template_id?: string | null
          terms_version?: string | null
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      seller_video_availability: {
        Row: {
          active: boolean
          created_at: string
          end_local_time: string
          id: string
          seller_id: string
          start_local_time: string
          updated_at: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          end_local_time: string
          id?: string
          seller_id: string
          start_local_time: string
          updated_at?: string
          weekday: number
        }
        Update: {
          active?: boolean
          created_at?: string
          end_local_time?: string
          id?: string
          seller_id?: string
          start_local_time?: string
          updated_at?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "seller_video_availability_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_video_blackouts: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          reason: string | null
          seller_id: string
          starts_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at: string
          id?: string
          reason?: string | null
          seller_id: string
          starts_at: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          reason?: string | null
          seller_id?: string
          starts_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_video_blackouts_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_video_settings: {
        Row: {
          buffer_minutes: number
          created_at: string
          default_duration_minutes: number
          enabled: boolean
          minimum_notice_minutes: number
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          buffer_minutes?: number
          created_at?: string
          default_duration_minutes?: number
          enabled?: boolean
          minimum_notice_minutes?: number
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          buffer_minutes?: number
          created_at?: string
          default_duration_minutes?: number
          enabled?: boolean
          minimum_notice_minutes?: number
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_video_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_partners: {
        Row: {
          admin_notes: string | null
          category: string
          company_name: string
          contact_form_url: string | null
          created_at: string
          description: string | null
          display_order: number
          email: string | null
          id: string
          is_active: boolean
          is_featured: boolean
          is_sponsored: boolean
          is_verified: boolean
          logo_url: string | null
          phone: string | null
          service_area: string | null
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          category: string
          company_name: string
          contact_form_url?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          email?: string | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          is_sponsored?: boolean
          is_verified?: boolean
          logo_url?: string | null
          phone?: string | null
          service_area?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          admin_notes?: string | null
          category?: string
          company_name?: string
          contact_form_url?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          email?: string | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          is_sponsored?: boolean
          is_verified?: boolean
          logo_url?: string | null
          phone?: string | null
          service_area?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      share_events: {
        Row: {
          caption: string | null
          channel: string
          content_type: string
          created_at: string
          entity_id: string | null
          id: string
          metadata: Json | null
          session_id: string | null
          share_url: string | null
          user_id: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          channel: string
          content_type: string
          created_at?: string
          entity_id?: string | null
          id?: string
          metadata?: Json | null
          session_id?: string | null
          share_url?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          caption?: string | null
          channel?: string
          content_type?: string
          created_at?: string
          entity_id?: string | null
          id?: string
          metadata?: Json | null
          session_id?: string | null
          share_url?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      share_templates: {
        Row: {
          caption: string
          channel: string
          created_at: string
          cta_text: string | null
          generated_by_model: string | null
          hashtags: string[] | null
          id: string
          listing_id: string | null
          performance_score: number | null
          updated_at: string
          use_count: number
          variant: string
        }
        ComputedFields: never
        Insert: {
          caption: string
          channel: string
          created_at?: string
          cta_text?: string | null
          generated_by_model?: string | null
          hashtags?: string[] | null
          id?: string
          listing_id?: string | null
          performance_score?: number | null
          updated_at?: string
          use_count?: number
          variant?: string
        }
        Update: {
          caption?: string
          channel?: string
          created_at?: string
          cta_text?: string | null
          generated_by_model?: string | null
          hashtags?: string[] | null
          id?: string
          listing_id?: string | null
          performance_score?: number | null
          updated_at?: string
          use_count?: number
          variant?: string
        }
        Relationships: []
      }
      shipment_tracking_events: {
        Row: {
          booking_id: string | null
          carrier: string | null
          created_at: string
          description: string | null
          estimated_delivery_at: string | null
          event_at: string
          fulfillment_session_id: string | null
          id: string
          paypal_debug_id: string | null
          paypal_sync_error: string | null
          paypal_sync_status: string
          paypal_synced_at: string | null
          recorded_by: string | null
          sale_transaction_id: string | null
          source: string
          status: string
          tracking_number: string | null
          tracking_url: string | null
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          carrier?: string | null
          created_at?: string
          description?: string | null
          estimated_delivery_at?: string | null
          event_at?: string
          fulfillment_session_id?: string | null
          id?: string
          paypal_debug_id?: string | null
          paypal_sync_error?: string | null
          paypal_sync_status?: string
          paypal_synced_at?: string | null
          recorded_by?: string | null
          sale_transaction_id?: string | null
          source?: string
          status?: string
          tracking_number?: string | null
          tracking_url?: string | null
        }
        Update: {
          booking_id?: string | null
          carrier?: string | null
          created_at?: string
          description?: string | null
          estimated_delivery_at?: string | null
          event_at?: string
          fulfillment_session_id?: string | null
          id?: string
          paypal_debug_id?: string | null
          paypal_sync_error?: string | null
          paypal_sync_status?: string
          paypal_synced_at?: string | null
          recorded_by?: string | null
          sale_transaction_id?: string | null
          source?: string
          status?: string
          tracking_number?: string | null
          tracking_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipment_tracking_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipment_tracking_events_fulfillment_session_id_fkey"
            columns: ["fulfillment_session_id"]
            isOneToOne: false
            referencedRelation: "fulfillment_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipment_tracking_events_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      signnow_templates: {
        Row: {
          created_at: string
          kind: string
          roles: NonNullable<Json>
          signnow_template_id: string
          status: string
          version: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          kind: string
          roles?: NonNullable<Json>
          signnow_template_id: string
          status?: string
          version?: string
        }
        Update: {
          created_at?: string
          kind?: string
          roles?: NonNullable<Json>
          signnow_template_id?: string
          status?: string
          version?: string
        }
        Relationships: []
      }
      signnow_webhook_events: {
        Row: {
          created_at: string
          error: string | null
          event_id: string
          event_type: string
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          event_id: string
          event_type: string
          id?: string
          payload: NonNullable<Json>
          processed_at?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          event_id?: string
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
        }
        Relationships: []
      }
      signup_phone_challenges: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          delivery_state: string
          expires_at: string
          id: string
          phone_e164: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          delivery_state?: string
          expires_at?: string
          id?: string
          phone_e164: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          delivery_state?: string
          expires_at?: string
          id?: string
          phone_e164?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      signup_phone_policy: {
        Row: {
          enforced_from: string | null
          id: boolean
          identity_enforced_from: string | null
        }
        ComputedFields: never
        Insert: {
          enforced_from?: string | null
          id?: boolean
          identity_enforced_from?: string | null
        }
        Update: {
          enforced_from?: string | null
          id?: boolean
          identity_enforced_from?: string | null
        }
        Relationships: []
      }
      signup_phone_verifications: {
        Row: {
          phone_e164: string
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          phone_e164: string
          user_id: string
          verified_at?: string
        }
        Update: {
          phone_e164?: string
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      sms_consent_events: {
        Row: {
          created_at: string
          disclosure_text_hash: string | null
          disclosure_version: string | null
          event_type: string
          id: string
          ip_address: unknown
          message_category: string | null
          metadata: Json | null
          phone_e164: string
          privacy_version: string | null
          provider_message_sid: string | null
          source: string
          terms_version: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          disclosure_text_hash?: string | null
          disclosure_version?: string | null
          event_type: string
          id?: string
          ip_address?: unknown
          message_category?: string | null
          metadata?: Json | null
          phone_e164: string
          privacy_version?: string | null
          provider_message_sid?: string | null
          source: string
          terms_version?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          disclosure_text_hash?: string | null
          disclosure_version?: string | null
          event_type?: string
          id?: string
          ip_address?: unknown
          message_category?: string | null
          metadata?: Json | null
          phone_e164?: string
          privacy_version?: string | null
          provider_message_sid?: string | null
          source?: string
          terms_version?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      sms_inbound_messages: {
        Row: {
          action_taken: string | null
          body: string
          created_at: string
          from_phone: string
          id: string
          matched_user_id: string | null
          raw_payload: Json | null
          to_phone: string
          twilio_message_sid: string | null
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          body: string
          created_at?: string
          from_phone: string
          id?: string
          matched_user_id?: string | null
          raw_payload?: Json | null
          to_phone: string
          twilio_message_sid?: string | null
        }
        Update: {
          action_taken?: string | null
          body?: string
          created_at?: string
          from_phone?: string
          id?: string
          matched_user_id?: string | null
          raw_payload?: Json | null
          to_phone?: string
          twilio_message_sid?: string | null
        }
        Relationships: []
      }
      sms_message_log_v2: {
        Row: {
          business_purpose: string
          consent_basis: NonNullable<Json>
          created_at: string
          delivery_status: string | null
          dispatch_key: string | null
          failure_reason: string | null
          id: string
          message_category: string
          provider_message_sid: string | null
          recipient_phone_e164: string
          send_status: string
          template_id: string
          template_variables: Json | null
          template_version: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_purpose: string
          consent_basis: NonNullable<Json>
          created_at?: string
          delivery_status?: string | null
          dispatch_key?: string | null
          failure_reason?: string | null
          id?: string
          message_category: string
          provider_message_sid?: string | null
          recipient_phone_e164: string
          send_status?: string
          template_id: string
          template_variables?: Json | null
          template_version?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          business_purpose?: string
          consent_basis?: NonNullable<Json>
          created_at?: string
          delivery_status?: string | null
          dispatch_key?: string | null
          failure_reason?: string | null
          id?: string
          message_category?: string
          provider_message_sid?: string | null
          recipient_phone_e164?: string
          send_status?: string
          template_id?: string
          template_variables?: Json | null
          template_version?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      sms_owner_relay_config: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          owner_number_verified: boolean
          owner_phone_e164: string
          updated_at: string
          updated_by: string | null
          verification_attempts: number
          verification_code_hash: string | null
          verification_expires_at: string | null
          verification_sent_at: string | null
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          owner_number_verified?: boolean
          owner_phone_e164: string
          updated_at?: string
          updated_by?: string | null
          verification_attempts?: number
          verification_code_hash?: string | null
          verification_expires_at?: string | null
          verification_sent_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          owner_number_verified?: boolean
          owner_phone_e164?: string
          updated_at?: string
          updated_by?: string | null
          verification_attempts?: number
          verification_code_hash?: string | null
          verification_expires_at?: string | null
          verification_sent_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      sms_owner_relay_conversations: {
        Row: {
          created_at: string
          customer_phone_e164: string
          expires_at: string
          id: string
          inbound_message_sid: string
          last_reply_at: string | null
          reference: string
          support_ticket_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_phone_e164: string
          expires_at: string
          id?: string
          inbound_message_sid: string
          last_reply_at?: string | null
          reference: string
          support_ticket_id?: string | null
        }
        Update: {
          created_at?: string
          customer_phone_e164?: string
          expires_at?: string
          id?: string
          inbound_message_sid?: string
          last_reply_at?: string | null
          reference?: string
          support_ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sms_owner_relay_conversations_support_ticket_id_fkey"
            columns: ["support_ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_owner_relay_events: {
        Row: {
          actor_id: string | null
          created_at: string
          detail: string | null
          event_type: string
          id: string
          provider_message_sid: string | null
          reference: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          detail?: string | null
          event_type: string
          id?: string
          provider_message_sid?: string | null
          reference?: string | null
          status: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          detail?: string | null
          event_type?: string
          id?: string
          provider_message_sid?: string | null
          reference?: string | null
          status?: string
        }
        Relationships: []
      }
      sms_preferences: {
        Row: {
          consent_source: string | null
          consent_version: string | null
          created_at: string
          id: string
          last_updated_at: string
          marketing_status: string
          opted_in_at: string | null
          opted_out_at: string | null
          phone_e164: string
          phone_verified_at: string | null
          transactional_status: string
          twilio_sync_status: string | null
          twilio_synced_at: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent_source?: string | null
          consent_version?: string | null
          created_at?: string
          id?: string
          last_updated_at?: string
          marketing_status?: string
          opted_in_at?: string | null
          opted_out_at?: string | null
          phone_e164: string
          phone_verified_at?: string | null
          transactional_status?: string
          twilio_sync_status?: string | null
          twilio_synced_at?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          consent_source?: string | null
          consent_version?: string | null
          created_at?: string
          id?: string
          last_updated_at?: string
          marketing_status?: string
          opted_in_at?: string | null
          opted_out_at?: string | null
          phone_e164?: string
          phone_verified_at?: string | null
          transactional_status?: string
          twilio_sync_status?: string | null
          twilio_synced_at?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      sms_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_body: string
          metadata: Json | null
          recipient_phone: string
          status: string
          template_name: string
          twilio_message_sid: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_body: string
          metadata?: Json | null
          recipient_phone: string
          status: string
          template_name: string
          twilio_message_sid?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_body?: string
          metadata?: Json | null
          recipient_phone?: string
          status?: string
          template_name?: string
          twilio_message_sid?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      sms_subscriptions: {
        Row: {
          accepts_alerts: boolean
          accepts_marketing: boolean
          accepts_transactional: boolean
          created_at: string
          id: string
          opted_in: boolean
          opted_out_at: string | null
          phone_number: string
          updated_at: string
          user_id: string
          verified: boolean
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          accepts_alerts?: boolean
          accepts_marketing?: boolean
          accepts_transactional?: boolean
          created_at?: string
          id?: string
          opted_in?: boolean
          opted_out_at?: string | null
          phone_number: string
          updated_at?: string
          user_id: string
          verified?: boolean
          verified_at?: string | null
        }
        Update: {
          accepts_alerts?: boolean
          accepts_marketing?: boolean
          accepts_transactional?: boolean
          created_at?: string
          id?: string
          opted_in?: boolean
          opted_out_at?: string | null
          phone_number?: string
          updated_at?: string
          user_id?: string
          verified?: boolean
          verified_at?: string | null
        }
        Relationships: []
      }
      sms_suppressions: {
        Row: {
          created_at: string
          id: string
          phone_e164: string
          provider_message_sid: string | null
          reason: string
          released_at: string | null
          released_by_event_id: string | null
          sender_or_program: string
          source: string
          suppressed_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          phone_e164: string
          provider_message_sid?: string | null
          reason: string
          released_at?: string | null
          released_by_event_id?: string | null
          sender_or_program?: string
          source: string
          suppressed_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          phone_e164?: string
          provider_message_sid?: string | null
          reason?: string
          released_at?: string | null
          released_by_event_id?: string | null
          sender_or_program?: string
          source?: string
          suppressed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sms_suppressions_released_by_event_id_fkey"
            columns: ["released_by_event_id"]
            isOneToOne: false
            referencedRelation: "sms_consent_events"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_thread_states: {
        Row: {
          action_needed: boolean
          created_at: string
          last_inbound_at: string | null
          last_outbound_at: string | null
          last_read_at: string | null
          last_read_by: string | null
          phone_e164: string
          unread: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_needed?: boolean
          created_at?: string
          last_inbound_at?: string | null
          last_outbound_at?: string | null
          last_read_at?: string | null
          last_read_by?: string | null
          phone_e164: string
          unread?: boolean
          updated_at?: string
        }
        Update: {
          action_needed?: boolean
          created_at?: string
          last_inbound_at?: string | null
          last_outbound_at?: string | null
          last_read_at?: string | null
          last_read_by?: string | null
          phone_e164?: string
          unread?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      sms_verification_codes: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          expires_at: string
          id: string
          phone_number: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          expires_at?: string
          id?: string
          phone_number: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          phone_number?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      spotlight_submission_media: {
        Row: {
          content_type: string | null
          created_at: string
          file_name: string | null
          id: string
          kind: string
          size_bytes: number | null
          sort_order: number
          storage_path: string
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          content_type?: string | null
          created_at?: string
          file_name?: string | null
          id?: string
          kind?: string
          size_bytes?: number | null
          sort_order?: number
          storage_path: string
          submission_id: string
        }
        Update: {
          content_type?: string | null
          created_at?: string
          file_name?: string | null
          id?: string
          kind?: string
          size_bytes?: number | null
          sort_order?: number
          storage_path?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "spotlight_submission_media_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "spotlight_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      spotlight_submissions: {
        Row: {
          admin_notes: string | null
          business_name: string
          business_type: string
          city: string
          consent_version: string
          contact_name: string
          created_at: string
          differentiator: string | null
          email: string
          facebook: string | null
          id: string
          instagram: string | null
          linkedin: string | null
          listing_id: string | null
          listing_url: string | null
          marketing_opt_in: boolean
          offerings: string
          other_social: string | null
          owns_content_consent: boolean
          owns_content_consent_at: string | null
          phone: string | null
          product_feedback_experience: string | null
          product_feedback_wishlist: string | null
          proud_of: string | null
          publication_consent: boolean
          publication_consent_at: string | null
          source: string | null
          state: string
          status: string
          story: string
          tiktok: string | null
          updated_at: string
          user_id: string | null
          website: string | null
          whats_new: string | null
          years_operating: string | null
          youtube: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          business_name: string
          business_type: string
          city: string
          consent_version?: string
          contact_name: string
          created_at?: string
          differentiator?: string | null
          email: string
          facebook?: string | null
          id?: string
          instagram?: string | null
          linkedin?: string | null
          listing_id?: string | null
          listing_url?: string | null
          marketing_opt_in?: boolean
          offerings: string
          other_social?: string | null
          owns_content_consent?: boolean
          owns_content_consent_at?: string | null
          phone?: string | null
          product_feedback_experience?: string | null
          product_feedback_wishlist?: string | null
          proud_of?: string | null
          publication_consent?: boolean
          publication_consent_at?: string | null
          source?: string | null
          state: string
          status?: string
          story: string
          tiktok?: string | null
          updated_at?: string
          user_id?: string | null
          website?: string | null
          whats_new?: string | null
          years_operating?: string | null
          youtube?: string | null
        }
        Update: {
          admin_notes?: string | null
          business_name?: string
          business_type?: string
          city?: string
          consent_version?: string
          contact_name?: string
          created_at?: string
          differentiator?: string | null
          email?: string
          facebook?: string | null
          id?: string
          instagram?: string | null
          linkedin?: string | null
          listing_id?: string | null
          listing_url?: string | null
          marketing_opt_in?: boolean
          offerings?: string
          other_social?: string | null
          owns_content_consent?: boolean
          owns_content_consent_at?: string | null
          phone?: string | null
          product_feedback_experience?: string | null
          product_feedback_wishlist?: string | null
          proud_of?: string | null
          publication_consent?: boolean
          publication_consent_at?: string | null
          source?: string | null
          state?: string
          status?: string
          story?: string
          tiktok?: string | null
          updated_at?: string
          user_id?: string | null
          website?: string | null
          whats_new?: string | null
          years_operating?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      square_billing_attempts: {
        Row: {
          amount_cents: number
          billing_interval: string | null
          cancel_confirmed_at: string | null
          cancel_reason: string | null
          cancel_requested_at: string | null
          card_id: string | null
          consent_id: string | null
          created_at: string
          currency: string
          customer_id: string | null
          environment: string
          id: string
          kind: string
          listing_id: string | null
          paid_through: string | null
          payment_id: string | null
          product_id: string
          purchase_id: string | null
          status: string
          subscription_id: string | null
          tax_cents: number
          tax_exemption_id: string | null
          tax_snapshot: Json | null
          tier: string | null
          updated_at: string
          user_id: string
          variation_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          billing_interval?: string | null
          cancel_confirmed_at?: string | null
          cancel_reason?: string | null
          cancel_requested_at?: string | null
          card_id?: string | null
          consent_id?: string | null
          created_at?: string
          currency: string
          customer_id?: string | null
          environment: string
          id?: string
          kind: string
          listing_id?: string | null
          paid_through?: string | null
          payment_id?: string | null
          product_id: string
          purchase_id?: string | null
          status?: string
          subscription_id?: string | null
          tax_cents?: number
          tax_exemption_id?: string | null
          tax_snapshot?: Json | null
          tier?: string | null
          updated_at?: string
          user_id: string
          variation_id?: string | null
        }
        Update: {
          amount_cents?: number
          billing_interval?: string | null
          cancel_confirmed_at?: string | null
          cancel_reason?: string | null
          cancel_requested_at?: string | null
          card_id?: string | null
          consent_id?: string | null
          created_at?: string
          currency?: string
          customer_id?: string | null
          environment?: string
          id?: string
          kind?: string
          listing_id?: string | null
          paid_through?: string | null
          payment_id?: string | null
          product_id?: string
          purchase_id?: string | null
          status?: string
          subscription_id?: string | null
          tax_cents?: number
          tax_exemption_id?: string | null
          tax_snapshot?: Json | null
          tier?: string | null
          updated_at?: string
          user_id?: string
          variation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "square_billing_attempts_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "square_billing_attempts_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "square_billing_attempts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "monetization_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "square_billing_attempts_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_pending_reconciliation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "square_billing_attempts_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "monetization_purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "square_billing_attempts_tax_exemption_id_fkey"
            columns: ["tax_exemption_id"]
            isOneToOne: false
            referencedRelation: "tax_exemptions"
            referencedColumns: ["id"]
          },
        ]
      }
      square_billing_plans: {
        Row: {
          billing_interval: string
          currency: string
          environment: string
          price_cents: number
          product_id: string
          variation_id: string
        }
        ComputedFields: never
        Insert: {
          billing_interval: string
          currency?: string
          environment: string
          price_cents: number
          product_id: string
          variation_id: string
        }
        Update: {
          billing_interval?: string
          currency?: string
          environment?: string
          price_cents?: number
          product_id?: string
          variation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "square_billing_plans_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "monetization_products"
            referencedColumns: ["id"]
          },
        ]
      }
      square_oauth_states: {
        Row: {
          created_at: string
          environment: string
          expires_at: string
          failed_at: string | null
          failure_code: string | null
          failure_stage: string | null
          return_path: string | null
          state: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          environment: string
          expires_at?: string
          failed_at?: string | null
          failure_code?: string | null
          failure_stage?: string | null
          return_path?: string | null
          state: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          environment?: string
          expires_at?: string
          failed_at?: string | null
          failure_code?: string | null
          failure_stage?: string | null
          return_path?: string | null
          state?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      square_seller_accounts: {
        Row: {
          access_token_encrypted: string
          business_name: string | null
          connected_at: string
          created_at: string
          currency: string
          environment: string
          id: string
          last_error: string | null
          location_id: string | null
          location_name: string | null
          merchant_id: string
          refresh_token_encrypted: string | null
          refreshed_at: string | null
          revoked_at: string | null
          scopes: string[]
          status: string
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token_encrypted: string
          business_name?: string | null
          connected_at?: string
          created_at?: string
          currency?: string
          environment: string
          id?: string
          last_error?: string | null
          location_id?: string | null
          location_name?: string | null
          merchant_id: string
          refresh_token_encrypted?: string | null
          refreshed_at?: string | null
          revoked_at?: string | null
          scopes?: string[]
          status?: string
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token_encrypted?: string
          business_name?: string | null
          connected_at?: string
          created_at?: string
          currency?: string
          environment?: string
          id?: string
          last_error?: string | null
          location_id?: string | null
          location_name?: string | null
          merchant_id?: string
          refresh_token_encrypted?: string | null
          refreshed_at?: string | null
          revoked_at?: string | null
          scopes?: string[]
          status?: string
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      square_webhook_events: {
        Row: {
          error: string | null
          event_id: string
          event_type: string
          merchant_id: string | null
          object_id: string | null
          outcome: string | null
          processed_at: string | null
          received_at: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          event_id: string
          event_type: string
          merchant_id?: string | null
          object_id?: string | null
          outcome?: string | null
          processed_at?: string | null
          received_at?: string
        }
        Update: {
          error?: string | null
          event_id?: string
          event_type?: string
          merchant_id?: string | null
          object_id?: string | null
          outcome?: string | null
          processed_at?: string | null
          received_at?: string
        }
        Relationships: []
      }
      stripe_webhook_events: {
        Row: {
          endpoint: string
          error_message: string | null
          event_type: string
          id: string
          last_retry_at: string | null
          payload: NonNullable<Json>
          processed_at: string
          retry_count: number
          status: string
          stripe_event_id: string
        }
        ComputedFields: never
        Insert: {
          endpoint?: string
          error_message?: string | null
          event_type: string
          id?: string
          last_retry_at?: string | null
          payload: NonNullable<Json>
          processed_at?: string
          retry_count?: number
          status?: string
          stripe_event_id: string
        }
        Update: {
          endpoint?: string
          error_message?: string | null
          event_type?: string
          id?: string
          last_retry_at?: string | null
          payload?: NonNullable<Json>
          processed_at?: string
          retry_count?: number
          status?: string
          stripe_event_id?: string
        }
        Relationships: []
      }
      support_ticket_attachments: {
        Row: {
          content_type: string | null
          created_at: string
          file_name: string
          id: string
          size_bytes: number | null
          storage_path: string
          ticket_id: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          content_type?: string | null
          created_at?: string
          file_name: string
          id?: string
          size_bytes?: number | null
          storage_path: string
          ticket_id: string
          uploaded_by?: string | null
        }
        Update: {
          content_type?: string | null
          created_at?: string
          file_name?: string
          id?: string
          size_bytes?: number | null
          storage_path?: string
          ticket_id?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_attachments_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_ticket_audit_events: {
        Row: {
          actor_id: string | null
          actor_type: string
          created_at: string
          details: NonNullable<Json>
          event_type: string
          external_ref: string | null
          id: string
          new_status: string | null
          previous_status: string | null
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_type?: string
          created_at?: string
          details?: NonNullable<Json>
          event_type: string
          external_ref?: string | null
          id?: string
          new_status?: string | null
          previous_status?: string | null
          ticket_id: string
        }
        Update: {
          actor_id?: string | null
          actor_type?: string
          created_at?: string
          details?: NonNullable<Json>
          event_type?: string
          external_ref?: string | null
          id?: string
          new_status?: string | null
          previous_status?: string | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_audit_events_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_ticket_messages: {
        Row: {
          author_id: string | null
          author_role: string
          body: string
          created_at: string
          id: string
          is_internal_note: boolean
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          author_role: string
          body: string
          created_at?: string
          id?: string
          is_internal_note?: boolean
          ticket_id: string
        }
        Update: {
          author_id?: string | null
          author_role?: string
          body?: string
          created_at?: string
          id?: string
          is_internal_note?: boolean
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_ticket_webhook_events: {
        Row: {
          created_at: string
          event_type: string
          external_event_id: string
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
          processing_error: string | null
          property_id: string | null
          source: string
          ticket_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          external_event_id: string
          id?: string
          payload: NonNullable<Json>
          processed_at?: string | null
          processing_error?: string | null
          property_id?: string | null
          source: string
          ticket_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          external_event_id?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          processing_error?: string | null
          property_id?: string | null
          source?: string
          ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_webhook_events_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          app_version: string | null
          assigned_to: string | null
          browser_info: string | null
          callback_phone_country: string | null
          callback_phone_display: string | null
          callback_phone_e164: string | null
          callback_phone_extension: string | null
          callback_phone_source: string | null
          category: string
          closed_at: string | null
          created_at: string
          customer_email: string | null
          customer_name: string | null
          delivery_attempted_at: string | null
          description: string
          device_type: string | null
          email_verified: boolean
          feature_area: string
          first_response_at: string | null
          first_response_due_at: string | null
          forwarded_at: string | null
          forwarding_last_error: string | null
          forwarding_status: string
          id: string
          is_blocking: boolean
          last_error_category: string | null
          last_error_id: string | null
          page_url: string | null
          payment_method: string | null
          priority: string
          reference_code: string
          related_booking_id: string | null
          related_conversation_id: string | null
          related_draft_id: string | null
          related_listing_id: string | null
          related_permit_roadmap_id: string | null
          related_reported_user_id: string | null
          related_review_id: string | null
          related_sale_transaction_id: string | null
          reply_email: string | null
          request_id: string | null
          resolution_notes: string | null
          resolved_at: string | null
          source: string
          status: string
          submission_channel: string | null
          tawk_chat_id: string | null
          tawk_property_id: string | null
          tawk_ticket_id: string | null
          title: string
          transaction_status: string | null
          updated_at: string
          user_id: string | null
          vapi_call_id: string | null
          vapi_tool_call_id: string | null
          what_happened_instead: string | null
          what_i_was_doing: string | null
          wizard_step: string | null
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          assigned_to?: string | null
          browser_info?: string | null
          callback_phone_country?: string | null
          callback_phone_display?: string | null
          callback_phone_e164?: string | null
          callback_phone_extension?: string | null
          callback_phone_source?: string | null
          category: string
          closed_at?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          delivery_attempted_at?: string | null
          description: string
          device_type?: string | null
          email_verified?: boolean
          feature_area: string
          first_response_at?: string | null
          first_response_due_at?: string | null
          forwarded_at?: string | null
          forwarding_last_error?: string | null
          forwarding_status?: string
          id?: string
          is_blocking?: boolean
          last_error_category?: string | null
          last_error_id?: string | null
          page_url?: string | null
          payment_method?: string | null
          priority?: string
          reference_code?: string
          related_booking_id?: string | null
          related_conversation_id?: string | null
          related_draft_id?: string | null
          related_listing_id?: string | null
          related_permit_roadmap_id?: string | null
          related_reported_user_id?: string | null
          related_review_id?: string | null
          related_sale_transaction_id?: string | null
          reply_email?: string | null
          request_id?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          source?: string
          status?: string
          submission_channel?: string | null
          tawk_chat_id?: string | null
          tawk_property_id?: string | null
          tawk_ticket_id?: string | null
          title: string
          transaction_status?: string | null
          updated_at?: string
          user_id?: string | null
          vapi_call_id?: string | null
          vapi_tool_call_id?: string | null
          what_happened_instead?: string | null
          what_i_was_doing?: string | null
          wizard_step?: string | null
        }
        Update: {
          app_version?: string | null
          assigned_to?: string | null
          browser_info?: string | null
          callback_phone_country?: string | null
          callback_phone_display?: string | null
          callback_phone_e164?: string | null
          callback_phone_extension?: string | null
          callback_phone_source?: string | null
          category?: string
          closed_at?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          delivery_attempted_at?: string | null
          description?: string
          device_type?: string | null
          email_verified?: boolean
          feature_area?: string
          first_response_at?: string | null
          first_response_due_at?: string | null
          forwarded_at?: string | null
          forwarding_last_error?: string | null
          forwarding_status?: string
          id?: string
          is_blocking?: boolean
          last_error_category?: string | null
          last_error_id?: string | null
          page_url?: string | null
          payment_method?: string | null
          priority?: string
          reference_code?: string
          related_booking_id?: string | null
          related_conversation_id?: string | null
          related_draft_id?: string | null
          related_listing_id?: string | null
          related_permit_roadmap_id?: string | null
          related_reported_user_id?: string | null
          related_review_id?: string | null
          related_sale_transaction_id?: string | null
          reply_email?: string | null
          request_id?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          source?: string
          status?: string
          submission_channel?: string | null
          tawk_chat_id?: string | null
          tawk_property_id?: string | null
          tawk_ticket_id?: string | null
          title?: string
          transaction_status?: string | null
          updated_at?: string
          user_id?: string | null
          vapi_call_id?: string | null
          vapi_tool_call_id?: string | null
          what_happened_instead?: string | null
          what_i_was_doing?: string | null
          wizard_step?: string | null
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
          scope: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
          scope?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
          scope?: string
        }
        Relationships: []
      }
      tax_exemptions: {
        Row: {
          attested_at: string
          certificate_number: string
          created_at: string
          document_path: string
          entity_name: string
          exemption_type: string
          id: string
          notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          revoke_reason: string | null
          revoked_at: string | null
          revoked_by: string | null
          state: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attested_at?: string
          certificate_number: string
          created_at?: string
          document_path: string
          entity_name: string
          exemption_type: string
          id?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          state: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attested_at?: string
          certificate_number?: string
          created_at?: string
          document_path?: string
          entity_name?: string
          exemption_type?: string
          id?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          state?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      transaction_evidence_events: {
        Row: {
          actor_id: string | null
          actor_label: string | null
          actor_role: string | null
          booking_id: string | null
          created_at: string
          detail: string | null
          event_type: string
          fulfillment_session_id: string | null
          handoff_session_id: string | null
          id: string
          metadata: NonNullable<Json>
          occurred_at: string
          sale_transaction_id: string | null
          status: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_label?: string | null
          actor_role?: string | null
          booking_id?: string | null
          created_at?: string
          detail?: string | null
          event_type: string
          fulfillment_session_id?: string | null
          handoff_session_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
          occurred_at?: string
          sale_transaction_id?: string | null
          status?: string | null
          title: string
        }
        Update: {
          actor_id?: string | null
          actor_label?: string | null
          actor_role?: string | null
          booking_id?: string | null
          created_at?: string
          detail?: string | null
          event_type?: string
          fulfillment_session_id?: string | null
          handoff_session_id?: string | null
          id?: string
          metadata?: NonNullable<Json>
          occurred_at?: string
          sale_transaction_id?: string | null
          status?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "transaction_evidence_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_evidence_events_fulfillment_session_id_fkey"
            columns: ["fulfillment_session_id"]
            isOneToOne: false
            referencedRelation: "fulfillment_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_evidence_events_handoff_session_id_fkey"
            columns: ["handoff_session_id"]
            isOneToOne: false
            referencedRelation: "handoff_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_evidence_events_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      transaction_terms: {
        Row: {
          acknowledged_at: string | null
          acknowledged_ip: unknown
          acknowledged_user_agent: string | null
          booking_id: string | null
          buyer_id: string | null
          commission_cents: number
          created_at: string
          deposit_cents: number
          host_id: string
          id: string
          listing_id: string
          payment_method: string
          previous_terms_id: string | null
          renter_fee_cents: number
          sale_transaction_id: string | null
          snapshot: NonNullable<Json>
          status: string
          stripe_session_id: string | null
          subtotal_cents: number
          terms_version: string
          total_cents: number
          transaction_mode: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_ip?: unknown
          acknowledged_user_agent?: string | null
          booking_id?: string | null
          buyer_id?: string | null
          commission_cents?: number
          created_at?: string
          deposit_cents?: number
          host_id: string
          id?: string
          listing_id: string
          payment_method: string
          previous_terms_id?: string | null
          renter_fee_cents?: number
          sale_transaction_id?: string | null
          snapshot: NonNullable<Json>
          status?: string
          stripe_session_id?: string | null
          subtotal_cents: number
          terms_version?: string
          total_cents: number
          transaction_mode: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_ip?: unknown
          acknowledged_user_agent?: string | null
          booking_id?: string | null
          buyer_id?: string | null
          commission_cents?: number
          created_at?: string
          deposit_cents?: number
          host_id?: string
          id?: string
          listing_id?: string
          payment_method?: string
          previous_terms_id?: string | null
          renter_fee_cents?: number
          sale_transaction_id?: string | null
          snapshot?: NonNullable<Json>
          status?: string
          stripe_session_id?: string | null
          subtotal_cents?: number
          terms_version?: string
          total_cents?: number
          transaction_mode?: string
        }
        Relationships: [
          {
            foreignKeyName: "transaction_terms_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "booking_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_terms_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_terms_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_terms_previous_terms_id_fkey"
            columns: ["previous_terms_id"]
            isOneToOne: false
            referencedRelation: "transaction_terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_terms_sale_transaction_id_fkey"
            columns: ["sale_transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_consents: {
        Row: {
          acceptance_text: string
          application_version: string | null
          consumed_at: string | null
          consumed_by_ref: string | null
          created_at: string
          document_id: string | null
          document_type: string
          document_version: string
          environment: string | null
          id: string
          ip: unknown
          locale: string | null
          method: string
          related_ids: NonNullable<Json>
          revocation_reason: string | null
          revoked_at: string | null
          route: string | null
          trigger_action: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acceptance_text: string
          application_version?: string | null
          consumed_at?: string | null
          consumed_by_ref?: string | null
          created_at?: string
          document_id?: string | null
          document_type: string
          document_version: string
          environment?: string | null
          id?: string
          ip?: unknown
          locale?: string | null
          method?: string
          related_ids?: NonNullable<Json>
          revocation_reason?: string | null
          revoked_at?: string | null
          route?: string | null
          trigger_action: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          acceptance_text?: string
          application_version?: string | null
          consumed_at?: string | null
          consumed_by_ref?: string | null
          created_at?: string
          document_id?: string | null
          document_type?: string
          document_version?: string
          environment?: string | null
          id?: string
          ip?: unknown
          locale?: string | null
          method?: string
          related_ids?: NonNullable<Json>
          revocation_reason?: string | null
          revoked_at?: string | null
          route?: string | null
          trigger_action?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_consents_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "legal_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      user_journey_state: {
        Row: {
          bookings_as_guest: number
          bookings_as_host: number
          created_at: string
          last_login_at: string | null
          last_touched_at: string
          listings_count: number
          published_count: number
          segment_tags: string[]
          signals: NonNullable<Json>
          stage: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bookings_as_guest?: number
          bookings_as_host?: number
          created_at?: string
          last_login_at?: string | null
          last_touched_at?: string
          listings_count?: number
          published_count?: number
          segment_tags?: string[]
          signals?: NonNullable<Json>
          stage?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bookings_as_guest?: number
          bookings_as_host?: number
          created_at?: string
          last_login_at?: string | null
          last_touched_at?: string
          listings_count?: number
          published_count?: number
          segment_tags?: string[]
          signals?: NonNullable<Json>
          stage?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vendi_listing_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          listing_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id: string
          listing_id: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          listing_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendi_listing_messages_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendi_listing_messages_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      video_walkthrough_consents: {
        Row: {
          accepted_at: string
          camera_permission_granted: boolean
          consent_type: string
          consent_version: string
          created_at: string
          id: string
          location_permission_granted: boolean
          location_permission_required: boolean
          meeting_type: string | null
          microphone_permission_granted: boolean
          recording_consent_granted: boolean
          recording_consent_version: string | null
          route: string | null
          source: string
          user_agent: string | null
          user_id: string
          walkthrough_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          camera_permission_granted?: boolean
          consent_type: string
          consent_version: string
          created_at?: string
          id?: string
          location_permission_granted?: boolean
          location_permission_required?: boolean
          meeting_type?: string | null
          microphone_permission_granted?: boolean
          recording_consent_granted?: boolean
          recording_consent_version?: string | null
          route?: string | null
          source?: string
          user_agent?: string | null
          user_id: string
          walkthrough_id?: string | null
        }
        Update: {
          accepted_at?: string
          camera_permission_granted?: boolean
          consent_type?: string
          consent_version?: string
          created_at?: string
          id?: string
          location_permission_granted?: boolean
          location_permission_required?: boolean
          meeting_type?: string | null
          microphone_permission_granted?: boolean
          recording_consent_granted?: boolean
          recording_consent_version?: string | null
          route?: string | null
          source?: string
          user_agent?: string | null
          user_id?: string
          walkthrough_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "video_walkthrough_consents_walkthrough_id_fkey"
            columns: ["walkthrough_id"]
            isOneToOne: false
            referencedRelation: "video_walkthroughs"
            referencedColumns: ["id"]
          },
        ]
      }
      video_walkthrough_events: {
        Row: {
          actor_id: string | null
          created_at: string
          event_type: string
          id: string
          metadata: NonNullable<Json>
          walkthrough_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          metadata?: NonNullable<Json>
          walkthrough_id: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          metadata?: NonNullable<Json>
          walkthrough_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_walkthrough_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_walkthrough_events_walkthrough_id_fkey"
            columns: ["walkthrough_id"]
            isOneToOne: false
            referencedRelation: "video_walkthroughs"
            referencedColumns: ["id"]
          },
        ]
      }
      video_walkthrough_participants: {
        Row: {
          created_at: string
          first_joined_at: string
          id: string
          is_present: boolean
          last_joined_at: string
          last_left_at: string | null
          last_participant_id: string | null
          meeting_session_id: string | null
          role: string
          room_name: string | null
          total_join_count: number
          updated_at: string
          user_id: string
          walkthrough_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          first_joined_at?: string
          id?: string
          is_present?: boolean
          last_joined_at?: string
          last_left_at?: string | null
          last_participant_id?: string | null
          meeting_session_id?: string | null
          role: string
          room_name?: string | null
          total_join_count?: number
          updated_at?: string
          user_id: string
          walkthrough_id: string
        }
        Update: {
          created_at?: string
          first_joined_at?: string
          id?: string
          is_present?: boolean
          last_joined_at?: string
          last_left_at?: string | null
          last_participant_id?: string | null
          meeting_session_id?: string | null
          role?: string
          room_name?: string | null
          total_join_count?: number
          updated_at?: string
          user_id?: string
          walkthrough_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_walkthrough_participants_walkthrough_id_fkey"
            columns: ["walkthrough_id"]
            isOneToOne: false
            referencedRelation: "video_walkthroughs"
            referencedColumns: ["id"]
          },
        ]
      }
      video_walkthrough_provider_rooms: {
        Row: {
          created_at: string
          disabled_at: string | null
          expires_at: string
          join_hook_configured: boolean
          meeting_type: string
          nbf_at: string | null
          provider: string
          room_name: string
          room_profile_version: string | null
          room_url: string | null
          scheduled_ends_at: string | null
          scheduled_starts_at: string | null
          updated_at: string
          walkthrough_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          disabled_at?: string | null
          expires_at: string
          join_hook_configured?: boolean
          meeting_type?: string
          nbf_at?: string | null
          provider?: string
          room_name: string
          room_profile_version?: string | null
          room_url?: string | null
          scheduled_ends_at?: string | null
          scheduled_starts_at?: string | null
          updated_at?: string
          walkthrough_id: string
        }
        Update: {
          created_at?: string
          disabled_at?: string | null
          expires_at?: string
          join_hook_configured?: boolean
          meeting_type?: string
          nbf_at?: string | null
          provider?: string
          room_name?: string
          room_profile_version?: string | null
          room_url?: string | null
          scheduled_ends_at?: string | null
          scheduled_starts_at?: string | null
          updated_at?: string
          walkthrough_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_walkthrough_provider_rooms_walkthrough_id_fkey"
            columns: ["walkthrough_id"]
            isOneToOne: true
            referencedRelation: "video_walkthroughs"
            referencedColumns: ["id"]
          },
        ]
      }
      video_walkthrough_recordings: {
        Row: {
          created_at: string
          duration_seconds: number | null
          error_code: string | null
          error_message: string | null
          id: string
          instance_id: string | null
          max_duration_seconds: number | null
          meeting_type: string
          provider: string
          provider_metadata: NonNullable<Json>
          provider_recording_id: string | null
          ready_at: string | null
          room_name: string
          started_at: string | null
          status: string
          stopped_at: string | null
          updated_at: string
          walkthrough_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          instance_id?: string | null
          max_duration_seconds?: number | null
          meeting_type?: string
          provider?: string
          provider_metadata?: NonNullable<Json>
          provider_recording_id?: string | null
          ready_at?: string | null
          room_name: string
          started_at?: string | null
          status?: string
          stopped_at?: string | null
          updated_at?: string
          walkthrough_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          instance_id?: string | null
          max_duration_seconds?: number | null
          meeting_type?: string
          provider?: string
          provider_metadata?: NonNullable<Json>
          provider_recording_id?: string | null
          ready_at?: string | null
          room_name?: string
          started_at?: string | null
          status?: string
          stopped_at?: string | null
          updated_at?: string
          walkthrough_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_walkthrough_recordings_walkthrough_id_fkey"
            columns: ["walkthrough_id"]
            isOneToOne: false
            referencedRelation: "video_walkthroughs"
            referencedColumns: ["id"]
          },
        ]
      }
      video_walkthroughs: {
        Row: {
          buyer_id: string
          buyer_note: string | null
          cancelled_at: string | null
          completed_at: string | null
          conversation_id: string | null
          created_at: string
          ends_at: string
          id: string
          listing_id: string
          meeting_ended_at: string | null
          meeting_started_at: string | null
          meeting_type: string
          provider: string
          requested_topics: string[]
          seller_id: string
          starts_at: string
          status: string
          timezone_snapshot: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          buyer_note?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          conversation_id?: string | null
          created_at?: string
          ends_at: string
          id?: string
          listing_id: string
          meeting_ended_at?: string | null
          meeting_started_at?: string | null
          meeting_type?: string
          provider?: string
          requested_topics?: string[]
          seller_id: string
          starts_at: string
          status?: string
          timezone_snapshot: string
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          buyer_note?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          conversation_id?: string | null
          created_at?: string
          ends_at?: string
          id?: string
          listing_id?: string
          meeting_ended_at?: string | null
          meeting_started_at?: string | null
          meeting_type?: string
          provider?: string
          requested_topics?: string[]
          seller_id?: string
          starts_at?: string
          status?: string
          timezone_snapshot?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_walkthroughs_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_walkthroughs_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_walkthroughs_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_walkthroughs_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_walkthroughs_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      voice_agent_leads: {
        Row: {
          budget: string | null
          category: string | null
          created_at: string
          dates: string | null
          id: string
          intent_type: string | null
          listing_mode: string | null
          location: string | null
          metadata: Json | null
          raw_transcript: string | null
          session_id: string | null
          summary: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          budget?: string | null
          category?: string | null
          created_at?: string
          dates?: string | null
          id?: string
          intent_type?: string | null
          listing_mode?: string | null
          location?: string | null
          metadata?: Json | null
          raw_transcript?: string | null
          session_id?: string | null
          summary: string
          user_id?: string | null
        }
        Update: {
          budget?: string | null
          category?: string | null
          created_at?: string
          dates?: string | null
          id?: string
          intent_type?: string | null
          listing_mode?: string | null
          location?: string | null
          metadata?: Json | null
          raw_transcript?: string | null
          session_id?: string | null
          summary?: string
          user_id?: string | null
        }
        Relationships: []
      }
      weekly_digests: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          article_excerpt: string
          article_image_url: string
          article_title: string
          article_url: string
          broadcast_id: string | null
          created_at: string
          featured_listing_ids: string[]
          id: string
          preview_text: string
          recipient_count: number | null
          sent_at: string | null
          sent_by: string | null
          status: string
          subject: string
          updated_at: string
          week_key: string
          whats_new: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          article_excerpt?: string
          article_image_url?: string
          article_title?: string
          article_url?: string
          broadcast_id?: string | null
          created_at?: string
          featured_listing_ids?: string[]
          id?: string
          preview_text?: string
          recipient_count?: number | null
          sent_at?: string | null
          sent_by?: string | null
          status?: string
          subject?: string
          updated_at?: string
          week_key: string
          whats_new?: NonNullable<Json>
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          article_excerpt?: string
          article_image_url?: string
          article_title?: string
          article_url?: string
          broadcast_id?: string | null
          created_at?: string
          featured_listing_ids?: string[]
          id?: string
          preview_text?: string
          recipient_count?: number | null
          sent_at?: string | null
          sent_by?: string | null
          status?: string
          subject?: string
          updated_at?: string
          week_key?: string
          whats_new?: NonNullable<Json>
        }
        Relationships: []
      }
      zendesk_ticket_comments: {
        Row: {
          author_email: string | null
          author_name: string | null
          author_role: string | null
          body: string
          created_at: string
          id: string
          is_public: boolean | null
          transaction_id: string | null
          zendesk_comment_id: string
          zendesk_created_at: string | null
          zendesk_ticket_id: string
        }
        ComputedFields: never
        Insert: {
          author_email?: string | null
          author_name?: string | null
          author_role?: string | null
          body: string
          created_at?: string
          id?: string
          is_public?: boolean | null
          transaction_id?: string | null
          zendesk_comment_id: string
          zendesk_created_at?: string | null
          zendesk_ticket_id: string
        }
        Update: {
          author_email?: string | null
          author_name?: string | null
          author_role?: string | null
          body?: string
          created_at?: string
          id?: string
          is_public?: boolean | null
          transaction_id?: string | null
          zendesk_comment_id?: string
          zendesk_created_at?: string | null
          zendesk_ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "zendesk_ticket_comments_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "sale_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      asset_requests_public: {
        Row: {
          asset_type: string | null
          budget_max: number | null
          budget_min: number | null
          city: string | null
          created_at: string | null
          end_date: string | null
          id: string | null
          is_public: boolean | null
          notes: string | null
          start_date: string | null
          state: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          asset_type?: string | null
          budget_max?: number | null
          budget_min?: number | null
          city?: string | null
          created_at?: string | null
          end_date?: string | null
          id?: string | null
          is_public?: boolean | null
          notes?: string | null
          start_date?: string | null
          state?: string | null
          title?: string | null
        }
        Update: {
          asset_type?: string | null
          budget_max?: number | null
          budget_min?: number | null
          city?: string | null
          created_at?: string | null
          end_date?: string | null
          id?: string | null
          is_public?: boolean | null
          notes?: string | null
          start_date?: string | null
          state?: string | null
          title?: string | null
        }
        Relationships: []
      }
      campus_partner_summary: {
        Row: {
          academic_year: string | null
          code: string | null
          expires_at: string | null
          id: string | null
          is_active: boolean | null
          net_platform_revenue_cents: number | null
          partner_name: string | null
          platform_fee_cents: number | null
          purchase_credit_cents: number | null
          purchase_gmv_cents: number | null
          purchase_min_cents: number | null
          purchase_redemptions: number | null
          purchase_uses_per_user: number | null
          redemptions: number | null
          refunded_cents: number | null
          refunded_transactions: number | null
          rental_cap_cents: number | null
          rental_gmv_cents: number | null
          rental_percent: number | null
          rental_redemptions: number | null
          rental_uses_per_user: number | null
          starts_at: string | null
          total_credit_cents: number | null
          unique_users: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      monetization_pending_reconciliation: {
        Row: {
          age: string | null
          amount_cents: number | null
          created_at: string | null
          fulfillment_status: string | null
          id: string | null
          listing_id: string | null
          paid_at: string | null
          product_id: string | null
          status:
            | Database["public"]["Enums"]["monetization_purchase_status"]
            | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          age?: never
          amount_cents?: number | null
          created_at?: string | null
          fulfillment_status?: string | null
          id?: string | null
          listing_id?: string | null
          paid_at?: string | null
          product_id?: string | null
          status?:
            | Database["public"]["Enums"]["monetization_purchase_status"]
            | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          user_id?: string | null
        }
        Update: {
          age?: never
          amount_cents?: number | null
          created_at?: string | null
          fulfillment_status?: string | null
          id?: string | null
          listing_id?: string | null
          paid_at?: string | null
          product_id?: string | null
          status?:
            | Database["public"]["Enums"]["monetization_purchase_status"]
            | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "monetization_purchases_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monetization_purchases_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "public_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monetization_purchases_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "monetization_products"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_attempts_safe: {
        Row: {
          attempt_number: number | null
          buyer_id: string | null
          completed_at: string | null
          created_at: string | null
          failure_category: string | null
          failure_code: string | null
          failure_message_safe: string | null
          id: string | null
          payment_record_id: string | null
          provider: Database["public"]["Enums"]["payment_provider"] | null
          provider_order_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_number?: number | null
          buyer_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          failure_category?: string | null
          failure_code?: string | null
          failure_message_safe?: string | null
          id?: string | null
          payment_record_id?: string | null
          provider?: Database["public"]["Enums"]["payment_provider"] | null
          provider_order_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          attempt_number?: number | null
          buyer_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          failure_category?: string | null
          failure_code?: string | null
          failure_message_safe?: string | null
          id?: string | null
          payment_record_id?: string | null
          provider?: Database["public"]["Enums"]["payment_provider"] | null
          provider_order_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_attempts_payment_record_id_fkey"
            columns: ["payment_record_id"]
            isOneToOne: false
            referencedRelation: "payment_records"
            referencedColumns: ["id"]
          },
        ]
      }
      public_listings: {
        Row: {
          accept_card_payment: boolean | null
          accept_cash_payment: boolean | null
          access_instructions: string | null
          address: string | null
          amenities: string[] | null
          available_from: string | null
          available_to: string | null
          buffer_time_mins: number | null
          category: Database["public"]["Enums"]["listing_category"] | null
          city: string | null
          cover_image_url: string | null
          created_at: string | null
          daily_enabled: boolean | null
          delivery_fee: number | null
          delivery_instructions: string | null
          delivery_radius_miles: number | null
          deposit_amount: number | null
          description: string | null
          featured_at: string | null
          featured_enabled: boolean | null
          featured_expires_at: string | null
          featured_source: string | null
          freight_category: string | null
          freight_payer: string | null
          fulfillment_type:
            | Database["public"]["Enums"]["fulfillment_type"]
            | null
          guest_draft_token: string | null
          height_inches: number | null
          highlights: string[] | null
          host_id: string | null
          hourly_enabled: boolean | null
          hourly_schedule: Json | null
          hourly_special_pricing: Json | null
          hours_of_access: string | null
          id: string | null
          image_urls: string[] | null
          instant_book: boolean | null
          latitude: number | null
          length_inches: number | null
          location_notes: string | null
          longitude: number | null
          max_hours: number | null
          min_hours: number | null
          min_notice_hours: number | null
          mode: Database["public"]["Enums"]["listing_mode"] | null
          operating_hours_end: string | null
          operating_hours_start: string | null
          pending_featured_payment: Json | null
          pickup_instructions: string | null
          pickup_location_text: string | null
          postal_code: string | null
          price_daily: number | null
          price_hourly: number | null
          price_monthly: number | null
          price_sale: number | null
          price_weekly: number | null
          proof_notary_enabled: boolean | null
          published_at: string | null
          rental_buffer_days: number | null
          rental_min_days: number | null
          slot_names: string[] | null
          state: string | null
          status: Database["public"]["Enums"]["listing_status"] | null
          subcategory: string | null
          title: string | null
          total_slots: number | null
          updated_at: string | null
          vendibook_freight_enabled: boolean | null
          video_urls: string[] | null
          view_count: number | null
          weight_lbs: number | null
          width_inches: number | null
        }
        ComputedFields: never
        Insert: {
          accept_card_payment?: boolean | null
          accept_cash_payment?: boolean | null
          access_instructions?: string | null
          address?: string | null
          amenities?: string[] | null
          available_from?: string | null
          available_to?: string | null
          buffer_time_mins?: number | null
          category?: Database["public"]["Enums"]["listing_category"] | null
          city?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          daily_enabled?: boolean | null
          delivery_fee?: number | null
          delivery_instructions?: string | null
          delivery_radius_miles?: number | null
          deposit_amount?: number | null
          description?: string | null
          featured_at?: string | null
          featured_enabled?: boolean | null
          featured_expires_at?: string | null
          featured_source?: string | null
          freight_category?: string | null
          freight_payer?: string | null
          fulfillment_type?:
            | Database["public"]["Enums"]["fulfillment_type"]
            | null
          guest_draft_token?: string | null
          height_inches?: number | null
          highlights?: string[] | null
          host_id?: string | null
          hourly_enabled?: boolean | null
          hourly_schedule?: Json | null
          hourly_special_pricing?: Json | null
          hours_of_access?: string | null
          id?: string | null
          image_urls?: string[] | null
          instant_book?: boolean | null
          latitude?: number | null
          length_inches?: number | null
          location_notes?: string | null
          longitude?: number | null
          max_hours?: number | null
          min_hours?: number | null
          min_notice_hours?: number | null
          mode?: Database["public"]["Enums"]["listing_mode"] | null
          operating_hours_end?: string | null
          operating_hours_start?: string | null
          pending_featured_payment?: Json | null
          pickup_instructions?: string | null
          pickup_location_text?: string | null
          postal_code?: string | null
          price_daily?: number | null
          price_hourly?: number | null
          price_monthly?: number | null
          price_sale?: number | null
          price_weekly?: number | null
          proof_notary_enabled?: boolean | null
          published_at?: string | null
          rental_buffer_days?: number | null
          rental_min_days?: number | null
          slot_names?: string[] | null
          state?: string | null
          status?: Database["public"]["Enums"]["listing_status"] | null
          subcategory?: string | null
          title?: string | null
          total_slots?: number | null
          updated_at?: string | null
          vendibook_freight_enabled?: boolean | null
          video_urls?: string[] | null
          view_count?: number | null
          weight_lbs?: number | null
          width_inches?: number | null
        }
        Update: {
          accept_card_payment?: boolean | null
          accept_cash_payment?: boolean | null
          access_instructions?: string | null
          address?: string | null
          amenities?: string[] | null
          available_from?: string | null
          available_to?: string | null
          buffer_time_mins?: number | null
          category?: Database["public"]["Enums"]["listing_category"] | null
          city?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          daily_enabled?: boolean | null
          delivery_fee?: number | null
          delivery_instructions?: string | null
          delivery_radius_miles?: number | null
          deposit_amount?: number | null
          description?: string | null
          featured_at?: string | null
          featured_enabled?: boolean | null
          featured_expires_at?: string | null
          featured_source?: string | null
          freight_category?: string | null
          freight_payer?: string | null
          fulfillment_type?:
            | Database["public"]["Enums"]["fulfillment_type"]
            | null
          guest_draft_token?: string | null
          height_inches?: number | null
          highlights?: string[] | null
          host_id?: string | null
          hourly_enabled?: boolean | null
          hourly_schedule?: Json | null
          hourly_special_pricing?: Json | null
          hours_of_access?: string | null
          id?: string | null
          image_urls?: string[] | null
          instant_book?: boolean | null
          latitude?: number | null
          length_inches?: number | null
          location_notes?: string | null
          longitude?: number | null
          max_hours?: number | null
          min_hours?: number | null
          min_notice_hours?: number | null
          mode?: Database["public"]["Enums"]["listing_mode"] | null
          operating_hours_end?: string | null
          operating_hours_start?: string | null
          pending_featured_payment?: Json | null
          pickup_instructions?: string | null
          pickup_location_text?: string | null
          postal_code?: string | null
          price_daily?: number | null
          price_hourly?: number | null
          price_monthly?: number | null
          price_sale?: number | null
          price_weekly?: number | null
          proof_notary_enabled?: boolean | null
          published_at?: string | null
          rental_buffer_days?: number | null
          rental_min_days?: number | null
          slot_names?: string[] | null
          state?: string | null
          status?: Database["public"]["Enums"]["listing_status"] | null
          subcategory?: string | null
          title?: string | null
          total_slots?: number | null
          updated_at?: string | null
          vendibook_freight_enabled?: boolean | null
          video_urls?: string[] | null
          view_count?: number | null
          weight_lbs?: number | null
          width_inches?: number | null
        }
        Relationships: []
      }
      stale_pending_email_claims: {
        Row: {
          created_at: string | null
          id: string | null
          idempotency_key: string | null
          message_id: string | null
          metadata: Json | null
          recipient_email: string | null
          stuck_for: string | null
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          idempotency_key?: string | null
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string | null
          stuck_for?: never
          template_name?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          idempotency_key?: string | null
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string | null
          stuck_for?: never
          template_name?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      abort_managed_relay: { Args: { p_message: string }; Returns: undefined }
      account_access_active: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      acknowledge_transaction_terms: {
        Args: { _ip: unknown; _terms_id: string; _ua: string }
        Returns: undefined
      }
      activate_pro_featured: { Args: { p_user: string }; Returns: string }
      admin_grant_complimentary_featured: {
        Args: { p_days?: number; p_listing_id: string }
        Returns: {
          accept_card_payment: boolean | null
          accept_cash_payment: boolean | null
          accept_paypal_checkout: boolean
          accepts_offers: boolean
          access_instructions: string | null
          address: string | null
          amenities: string[] | null
          available_from: string | null
          available_to: string | null
          boost_history: NonNullable<Json>
          buffer_time_mins: number | null
          category: Database["public"]["Enums"]["listing_category"]
          city: string | null
          condition: string | null
          coupler_type: string | null
          cover_image_url: string | null
          created_at: string
          creation_session_key: string | null
          daily_enabled: boolean | null
          deleted_at: string | null
          delivery_fee: number | null
          delivery_fee_type: string
          delivery_instructions: string | null
          delivery_radius_miles: number | null
          deposit_amount: number | null
          description: string
          featured_at: string | null
          featured_enabled: boolean | null
          featured_expires_at: string | null
          featured_source: string | null
          freight_category: string | null
          freight_payer: string | null
          fuel_type: string | null
          fulfillment_type: Database["public"]["Enums"]["fulfillment_type"]
          guest_draft_token: string | null
          has_lien: string | null
          height_inches: number | null
          highlights: string[] | null
          hitch_ball_size: string | null
          host_id: string | null
          hourly_enabled: boolean | null
          hourly_schedule: Json | null
          hourly_special_pricing: Json | null
          hours_of_access: string | null
          id: string
          image_urls: string[] | null
          included_items: string | null
          instant_book: boolean | null
          kitchen_build_year: number | null
          kitchen_build_year_unknown: boolean
          known_problems: NonNullable<Json>
          latitude: number | null
          legacy_pickup_contact_text: string | null
          length_inches: number | null
          location_notes: string | null
          longitude: number | null
          make: string | null
          max_hours: number | null
          mileage: number | null
          min_hours: number | null
          min_notice_hours: number | null
          min_offer_amount: number | null
          mode: Database["public"]["Enums"]["listing_mode"]
          model: string | null
          moderation_status: string
          no_known_problems: boolean
          operating_hours_end: string | null
          operating_hours_start: string | null
          operational_status: string | null
          pending_featured_payment: Json | null
          photos_exclusions_answered: boolean
          photos_exclusions_note: string | null
          pickup_instructions: string | null
          pickup_location_text: string | null
          postal_code: string | null
          price_daily: number | null
          price_hourly: number | null
          price_monthly: number | null
          price_negotiable: boolean
          price_sale: number | null
          price_weekly: number | null
          proof_notary_enabled: boolean | null
          published_at: string | null
          rental_buffer_days: number | null
          rental_min_days: number | null
          renter_provides_tow_vehicle: boolean | null
          return_instructions: string | null
          slot_names: string[] | null
          source_listing_id: string | null
          space_sqft: number | null
          state: string | null
          status: Database["public"]["Enums"]["listing_status"]
          subcategory: string | null
          title: string
          title_status: string | null
          total_slots: number | null
          tow_vehicle_requirement: string | null
          trailer_plug_type: string | null
          unlisted: boolean
          updated_at: string
          vendi_session_key: string | null
          vendibook_freight_enabled: boolean | null
          video_urls: string[] | null
          view_count: number | null
          weight_lbs: number | null
          width_inches: number | null
          year_built: number | null
        }
        SetofOptions: {
          from: "*"
          to: "listings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_operations_snapshot: { Args: { p_days?: number }; Returns: Json }
      admin_update_referral_config: {
        Args: {
          p_hold_days: number
          p_is_active: boolean
          p_min_transaction_value: number
          p_monthly_cap: number
          p_program_type: string
          p_reward_amount: number
        }
        Returns: {
          hold_days: number
          is_active: boolean
          min_transaction_value: number
          monthly_cap: number | null
          program_type: string
          reward_amount: number
          updated_at: string
          updated_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "referral_program_config"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      answer_listing_question: {
        Args: { p_answer: string; p_question_id: string }
        Returns: undefined
      }
      append_managed_inquiry_message: {
        Args: {
          p_actor: string
          p_body: string
          p_inquiry: string
          p_request: string
          p_role: string
        }
        Returns: string
      }
      apply_featured_subscription_period: {
        Args: { p_attempt: string; p_paid_through: string }
        Returns: undefined
      }
      ask_listing_question: {
        Args: {
          p_email?: string
          p_listing_id: string
          p_name?: string
          p_question: string
        }
        Returns: string
      }
      bs_add_member_by_email: {
        Args: { p_email: string; p_manufacturer_id: string; p_role?: string }
        Returns: undefined
      }
      bs_assign_region: {
        Args: { p_manufacturer_id: string; p_region_id: string }
        Returns: undefined
      }
      bs_build_message: {
        Args: { p_body: string; p_build_id: string }
        Returns: undefined
      }
      bs_can_see_build: { Args: { _build_id: string }; Returns: boolean }
      bs_is_member: {
        Args: { _manufacturer_id: string; _min_role?: string }
        Returns: boolean
      }
      bs_issue_quote: {
        Args: {
          p_build_id: string
          p_delivery_terms: string
          p_lead_time_weeks: number
          p_lines: Json
          p_reason?: string
          p_valid_days?: number
        }
        Returns: string
      }
      bs_partner_review: {
        Args: {
          p_body?: string
          p_build_id: string
          p_data?: Json
          p_kind: string
        }
        Returns: undefined
      }
      bs_price_build: {
        Args: {
          p_delivery_method?: string
          p_equipment_ids: string[]
          p_model_id: string
          p_zip: string
        }
        Returns: Json
      }
      bs_resolve_zip: { Args: { p_zip: string }; Returns: Json }
      bs_respond_quote: {
        Args: { p_accept: boolean; p_note?: string; p_quote_id: string }
        Returns: undefined
      }
      bs_save_build: {
        Args: {
          p_config: Json
          p_delivery_method?: string
          p_model_id: string
          p_name?: string
          p_zip: string
        }
        Returns: string
      }
      bs_submit_build: {
        Args: { p_build_id: string; p_note?: string }
        Returns: undefined
      }
      bs_zip_manufacturer: {
        Args: { p_zip: string }
        Returns: Record<string, unknown>
      }
      buyer_city_inventory: {
        Args: {
          p_category: string
          p_city: string
          p_lat: number
          p_lng: number
          p_local_cities?: string[]
          p_state: string
          p_state_name: string
        }
        Returns: Json
      }
      buyermatch_action: {
        Args: { _action: string; _payload?: Json }
        Returns: Json
      }
      buyermatch_entitled: { Args: { _user: string }; Returns: boolean }
      buyermatch_pause_ineligible: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      buyermatch_track_visit: {
        Args: {
          _consent: boolean
          _listing_id: string
          _referrer_host?: string
          _session: string
          _token: string
        }
        Returns: boolean
      }
      calculate_booking_end_timestamp: {
        Args: { p_end_date: string; p_hourly_slots: Json }
        Returns: string
      }
      campus_partner_report: {
        Args: { p_from?: string; p_to?: string }
        Returns: {
          academic_year: string
          code: string
          credits_cents: number
          expires_at: string
          id: string
          is_active: boolean
          net_platform_revenue_cents: number
          partner_name: string
          partner_state: string
          platform_fee_cents: number
          purchase_credit_cents: number
          purchase_gmv_cents: number
          purchase_min_cents: number
          purchase_redemptions: number
          purchase_uses_per_user: number
          refunded_cents: number
          refunded_transactions: number
          rental_cap_cents: number
          rental_gmv_cents: number
          rental_percent: number
          rental_redemptions: number
          rental_uses_per_user: number
          starts_at: string
          unique_users: number
        }[]
      }
      cancel_video_walkthrough: {
        Args: { _walkthrough_id: string }
        Returns: {
          buyer_id: string
          buyer_note: string | null
          cancelled_at: string | null
          completed_at: string | null
          conversation_id: string | null
          created_at: string
          ends_at: string
          id: string
          listing_id: string
          meeting_ended_at: string | null
          meeting_started_at: string | null
          meeting_type: string
          provider: string
          requested_topics: string[]
          seller_id: string
          starts_at: string
          status: string
          timezone_snapshot: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "video_walkthroughs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      check_booking_availability: {
        Args: {
          p_end_date: string
          p_exclude_booking_id?: string
          p_hourly_slots?: Json
          p_is_hourly_booking?: boolean
          p_listing_id: string
          p_slot_number?: number
          p_start_date: string
        }
        Returns: Json
      }
      claim_account_closure_attempt: {
        Args: { p_user_id: string }
        Returns: Json
      }
      claim_commerce_emails: {
        Args: { _actor?: string; _token: string }
        Returns: {
          actor_id: string | null
          created_at: string
          email_attempts: number
          email_last_error: string | null
          email_lease_token: string | null
          email_lease_until: string | null
          email_next_attempt_at: string
          email_sent_at: string | null
          event_key: string
          event_type: string
          id: string
          link: string
          message: string
          recipient_id: string
          sale_id: string
          title: string
        }[]
        SetofOptions: {
          from: "*"
          to: "commerce_events"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_offer_email: {
        Args: { p_event: string; p_offer: string; p_token: string }
        Returns: boolean
      }
      claim_owner_events_budget: { Args: { p_user_id: string }; Returns: Json }
      claim_post_publish_feedback: { Args: { p_limit?: number }; Returns: Json }
      claim_rental_capture: { Args: { p_record: string }; Returns: undefined }
      claim_seller_verification_retry: {
        Args: { _user_id: string }
        Returns: boolean
      }
      close_my_account: { Args: { confirmation: string }; Returns: Json }
      close_my_account_unverified_internal: {
        Args: { confirmation: string }
        Returns: Json
      }
      commerce_admin_cancel: {
        Args: { _actor: string; _reason: string; _request: string }
        Returns: undefined
      }
      commerce_cancel_invoice: {
        Args: { _actor: string; _invoice: string }
        Returns: undefined
      }
      commerce_check_release_ready: {
        Args: { _sale: string }
        Returns: boolean
      }
      commerce_claim_invoice: {
        Args: { _actor: string; _sale: string }
        Returns: {
          admin_note: string | null
          auto_disbursement_at: string | null
          buyer_id: string
          buyer_snapshot: NonNullable<Json>
          currency: string
          delivery_cents: number
          disbursement_status: string
          due_at: string
          equipment_cents: number
          external_invoice_reference: string | null
          external_invoice_url: string | null
          fee_snapshot: NonNullable<Json>
          freight_cents: number
          id: string
          invoice_method: string
          invoice_number: string
          issued_at: string
          listing_id: string
          paid_at: string | null
          payment_recorded_by: string | null
          payment_reference: string | null
          paypal_capture_id: string | null
          release_ready_at: string | null
          release_reference: string | null
          released_at: string | null
          released_by: string | null
          request_id: string
          sale_id: string
          seller_id: string
          seller_snapshot: NonNullable<Json>
          status: string
          tax_cents: number
          tax_snapshot: NonNullable<Json>
          terms_snapshot: NonNullable<Json>
          total_cents: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "sale_invoices"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      commerce_event: {
        Args: {
          _actor: string
          _key: string
          _link: string
          _message: string
          _recipient: string
          _sale: string
          _title: string
          _type: string
        }
        Returns: undefined
      }
      commerce_expire_unpaid: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      commerce_notify_admins: {
        Args: {
          _actor: string
          _key: string
          _link: string
          _message: string
          _sale: string
          _title: string
          _type: string
        }
        Returns: undefined
      }
      commerce_record_invoice_sent: {
        Args: {
          _actor: string
          _delivery: number
          _due_days: number
          _equipment: number
          _fee: number
          _freight: number
          _invoice_reference?: string
          _invoice_url?: string
          _note?: string
          _request: string
          _tax: number
          _tax_jurisdiction?: string
        }
        Returns: string
      }
      commerce_record_payment: {
        Args: {
          _actor: string
          _invoice: string
          _received_at?: string
          _reference: string
        }
        Returns: undefined
      }
      commerce_record_release: {
        Args: { _actor: string; _invoice: string; _reference: string }
        Returns: undefined
      }
      commerce_request_action: {
        Args: {
          _action: string
          _actor: string
          _proposed?: Json
          _request: string
          _revision: number
        }
        Returns: Json
      }
      commerce_review_tax: {
        Args: {
          _actor: string
          _classification: string
          _evidence: string
          _exemption?: string
          _jurisdiction: string
          _request: string
          _responsible: string
          _revision: number
          _tax: number
        }
        Returns: undefined
      }
      commerce_submit_request: {
        Args: {
          _ack_version: string
          _acknowledged: boolean
          _actor: string
          _sale: string
        }
        Returns: string
      }
      complete_managed_relay: {
        Args: { p_email_id: string; p_message: string }
        Returns: undefined
      }
      confirm_marketplace_updates: { Args: { p_hash: string }; Returns: Json }
      count_purchase_referrals_this_month: {
        Args: { p_referrer_id: string }
        Returns: number
      }
      create_managed_inquiry: {
        Args: {
          p_body: string
          p_email: string
          p_ip_hash: string
          p_listing: string
          p_name: string
          p_request: string
          p_token_hash: string
        }
        Returns: string
      }
      create_video_walkthrough: {
        Args: {
          _buyer_note?: string
          _conversation_id?: string
          _listing_id: string
          _requested_topics?: string[]
          _starts_at: string
        }
        Returns: {
          buyer_id: string
          buyer_note: string | null
          cancelled_at: string | null
          completed_at: string | null
          conversation_id: string | null
          created_at: string
          ends_at: string
          id: string
          listing_id: string
          meeting_ended_at: string | null
          meeting_started_at: string | null
          meeting_type: string
          provider: string
          requested_topics: string[]
          seller_id: string
          starts_at: string
          status: string
          timezone_snapshot: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "video_walkthroughs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_legal_document: {
        Args: { _document_type: string }
        Returns: {
          body_markdown: string
          change_summary: string | null
          content_hash: string
          created_at: string
          created_by: string | null
          document_type: string
          effective_at: string
          id: string
          requires_reacceptance: boolean
          slug: string
          status: string
          summary: string | null
          title: string
          version: string
        }
        SetofOptions: {
          from: "*"
          to: "legal_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      decline_held_member_message: {
        Args: {
          p_declined_by?: string
          p_message: string
          p_reason: string
          p_table: string
        }
        Returns: undefined
      }
      dispatch_agent_contact_report: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      dispatch_agent_conversation_audit: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      dispatch_native_push_jobs: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      dispatch_reddit_scheduled_posts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      dispatch_square_reconcile: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      dispatch_support_text_reconciliation: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      dispatch_support_text_sync: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      equipment_reservation_status: {
        Args: { _listings: string[] }
        Returns: {
          listing_id: string
          status: string
        }[]
      }
      expire_offer_batch: { Args: Record<PropertyKey, never>; Returns: number }
      featured_listing_sold: { Args: { p_listing: string }; Returns: boolean }
      finish_commerce_email: {
        Args: { _error?: string; _event: string; _token: string }
        Returns: undefined
      }
      finish_offer_email: {
        Args: {
          p_error?: string
          p_event: string
          p_offer: string
          p_token: string
        }
        Returns: undefined
      }
      format_public_name: {
        Args: { _fallback?: string; _first: string; _last: string }
        Returns: string
      }
      freeze_payable_for_case: {
        Args: { _case_id: string; _payable_id: string }
        Returns: undefined
      }
      fulfill_square_addon: {
        Args: {
          p_amount: number
          p_attempt: string
          p_currency: string
          p_payment: string
        }
        Returns: undefined
      }
      get_all_asset_requests: {
        Args: Record<PropertyKey, never>
        Returns: {
          admin_notes: string | null
          asset_type: string
          assigned_to: string | null
          budget_max: number | null
          budget_min: number | null
          city: string
          created_at: string
          email: string | null
          end_date: string | null
          id: string
          intent: string | null
          is_public: boolean
          listing_id: string | null
          matched_listing_id: string | null
          name: string | null
          notes: string | null
          phone: string | null
          source_page: string | null
          start_date: string | null
          state: string | null
          status: string | null
          timeline: string | null
          title: string | null
          updated_at: string
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "asset_requests"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_conversation_participant_profile: {
        Args: { _user_id: string }
        Returns: {
          avatar_url: string
          full_name: string
          id: string
        }[]
      }
      get_feedback_by_token: {
        Args: { _token: string }
        Returns: {
          context_id: string
          context_type: string
          created_at: string
          email: string
          id: string
          message: string
          metadata: Json
          nps: number
          rating: number
        }[]
      }
      get_hero_listings: {
        Args: { p_limit?: number }
        Returns: {
          category: string
          city: string
          cover_image_url: string
          id: string
          mode: string
          priority: number
          state: string
          title: string
        }[]
      }
      get_host_avg_response_time: {
        Args: { host_user_id: string }
        Returns: string
      }
      get_host_verification_status: {
        Args: { host_ids: string[] }
        Returns: {
          id: string
          identity_verified: boolean
        }[]
      }
      get_listing_busy_slots: {
        Args: { _listing_id: string }
        Returns: {
          end_date: string
          end_time: string
          hourly_slots: Json
          is_hourly_booking: boolean
          slot_number: number
          start_date: string
          start_time: string
          status: string
        }[]
      }
      get_listing_favorite_count: {
        Args: { listing_uuid: string }
        Returns: number
      }
      get_listing_reviews_safe: {
        Args: { p_listing_id: string }
        Returns: {
          booking_id: string
          created_at: string
          host_id: string
          id: string
          listing_id: string
          rating: number
          review_text: string
          reviewer_avatar_url: string
          reviewer_display_name: string
          updated_at: string
        }[]
      }
      get_my_seller_verification: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_my_square_connection: {
        Args: Record<PropertyKey, never>
        Returns: {
          business_name: string
          connected_at: string
          environment: string
          location_name: string
          merchant_id: string
          status: string
        }[]
      }
      get_public_feature_flag: { Args: { flag_key: string }; Returns: boolean }
      get_referral_leaderboard: {
        Args: { p_limit?: number }
        Returns: {
          display_name: string
          is_me: boolean
          qualified_count: number
          rank: number
          referrer_id: string
        }[]
      }
      get_removed_conversation_notice: {
        Args: { _conversation_id: string }
        Returns: string
      }
      get_safe_host_profile: {
        Args: { host_user_id: string }
        Returns: {
          avatar_url: string
          bio: string
          business_name: string
          created_at: string
          display_name: string
          first_name: string
          full_name: string
          header_image_url: string
          id: string
          identity_verified: boolean
          last_active_at: string
          last_name: string
          pinned_listing_id: string
          public_city: string
          public_state: string
          shop_policies: Json
          username: string
        }[]
      }
      get_user_roles: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      get_video_walkthrough_slots: {
        Args: { _from: string; _listing_id: string; _to: string }
        Returns: {
          ends_at: string
          seller_timezone: string
          starts_at: string
        }[]
      }
      has_permit_path_plus: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      host_active_listing_limit: { Args: { _user_id: string }; Returns: number }
      host_square_ready: { Args: { _host_id: string }; Returns: boolean }
      import_managed_lead: { Args: { p_lead: string }; Returns: string }
      increment_referral_counter: {
        Args: { p_owner_id: string }
        Returns: undefined
      }
      ingest_managed_reply: {
        Args: {
          p_body: string
          p_inquiry: string
          p_role: string
          p_source_email_id: string
        }
        Returns: string
      }
      internal_cron_secret: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      invoke_edge_function: {
        Args: { _body?: Json; _fn: string }
        Returns: number
      }
      is_admin: { Args: { user_id: string }; Returns: boolean }
      is_blocked_signup_email: { Args: { p_email: string }; Returns: boolean }
      is_dispute_case_participant: {
        Args: { _case_id: string; _user_id: string }
        Returns: boolean
      }
      is_document_participant: {
        Args: {
          _doc: Omit<
            Database["public"]["Tables"]["documents"]["Row"],
            Database["public"]["Tables"]["documents"]["ComputedFields"]
          >
          _uid: string
        }
        Returns: boolean
      }
      is_fast_responder: { Args: { host_user_id: string }; Returns: boolean }
      is_handoff_participant: {
        Args: { _booking: string; _sale: string }
        Returns: boolean
      }
      is_host_account_active: { Args: { _host_id: string }; Returns: boolean }
      is_listing_publicly_visible: {
        Args: { _listing_id: string }
        Returns: boolean
      }
      is_privileged_financial_writer: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_seller_identity_verified: {
        Args: { _user_id: string }
        Returns: boolean
      }
      list_payable_referrers: {
        Args: { p_min_payout?: number }
        Returns: {
          referral_ids: string[]
          referrer_id: string
          total_owed: number
        }[]
      }
      listing_committed_sale: {
        Args: { _exclude_sale?: string; _listing_id: string }
        Returns: string
      }
      listing_purchase_state: { Args: { _listing_id: string }; Returns: Json }
      listing_sale_committed: {
        Args: { _listing_id: string }
        Returns: boolean
      }
      listing_video_walkthrough_enabled: {
        Args: { _listing_id: string }
        Returns: boolean
      }
      log_referral_status_change:
        | {
            Args: {
              p_new_status: string
              p_note?: string
              p_referral_id: string
              p_source?: string
            }
            Returns: undefined
          }
        | {
            Args: {
              p_action_type?: string
              p_idempotency_key?: string
              p_new_status: string
              p_note?: string
              p_referral_id: string
              p_source?: string
            }
            Returns: undefined
          }
      lookup_promo_code: {
        Args: { p_code: string }
        Returns: {
          applies_to: string
          code: string
          current_uses: number
          discount_type: string
          discount_value: number
          expires_at: string
          id: string
          is_active: boolean
          max_uses: number
          min_purchase_amount: number
        }[]
      }
      lookup_referral_code: {
        Args: { p_code: string }
        Returns: {
          code: string
          get_amount: number
          give_amount: number
          owner_id: string
        }[]
      }
      mark_listing_sold: { Args: { p_listing: string }; Returns: undefined }
      marketplace_updates_audience: {
        Args: { p_role: string; p_topic: string; p_zips?: string[] }
        Returns: {
          email: string
          name: string
          phone_e164: string
          role: string
          sms_status: string
          topics: string[]
          zip: string
        }[]
      }
      merge_permit_item: {
        Args: {
          p_field_ts: Json
          p_item_key: string
          p_patch: Json
          p_roadmap_id: string
        }
        Returns: {
          archived: boolean
          archived_at: string | null
          archived_reason: string | null
          created_at: string
          expires_on: string | null
          field_updated_at: NonNullable<Json>
          id: string
          issue_date: string | null
          issuing_agency: string | null
          item_key: string
          notes: string | null
          permit_number: string | null
          roadmap_id: string
          status: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "permit_items"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      message_account_active: { Args: { actor?: string }; Returns: boolean }
      message_contact_info_problem: { Args: { body: string }; Returns: string }
      message_content_problem: {
        Args: { body: string; is_new: boolean }
        Returns: string
      }
      message_needs_manual_review: {
        Args: { body: string; has_attachment: boolean }
        Returns: boolean
      }
      message_normalize: { Args: { value: string }; Returns: string }
      message_recipient: {
        Args: { actor: string; kind: string; thread: string }
        Returns: string
      }
      message_reserved_name: { Args: { value: string }; Returns: boolean }
      message_safety_context: {
        Args: { kind: string; thread: string }
        Returns: Json
      }
      meta_muse_action: {
        Args: { _action: string; _payload?: Json }
        Returns: Json
      }
      meta_muse_inventory: { Args: Record<PropertyKey, never>; Returns: Json }
      meta_muse_listing_eligible: { Args: { _id: string }; Returns: boolean }
      meta_muse_take_rate: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      offer_terms_current: {
        Args: Record<PropertyKey, never>
        Returns: {
          body: string
          version: string
        }[]
      }
      operations_us_state: { Args: { value: string }; Returns: string }
      owner_university_account_active: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      owner_university_author_label: {
        Args: { p_user_id: string }
        Returns: string
      }
      owner_university_community_action: {
        Args: {
          p_action: string
          p_body?: string
          p_post_id?: string
          p_sort?: string
        }
        Returns: Json
      }
      owner_university_community_feed: {
        Args: { p_sort: string; p_user_id: string }
        Returns: Json
      }
      owner_university_safe_body: { Args: { p_body: string }; Returns: boolean }
      partner_code_active_uses: {
        Args: {
          p_code_id: string
          p_exclude_record?: string
          p_kind: string
          p_user: string
        }
        Returns: number
      }
      public_display_name: {
        Args: { _fallback?: string; _user_id: string }
        Returns: string
      }
      public_question_name: { Args: { full_name: string }; Returns: string }
      public_question_problem: { Args: { body: string }; Returns: string }
      publish_buyermatch_monitoring_report: {
        Args: {
          _campaign: string
          _evidence: string
          _key: string
          _report: Json
        }
        Returns: string
      }
      publish_buyermatch_progress: {
        Args: {
          _campaign: string
          _evidence: string
          _key: string
          _next_update_at: string
          _steps: Json
        }
        Returns: string
      }
      publish_buyermatch_status_report: {
        Args: {
          _campaign: string
          _evidence: string
          _key: string
          _next_update_at: string
          _report: Json
        }
        Returns: string
      }
      purge_expired_permit_soft_deletes: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      purge_paypal_api_logs: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      reconcile_square_addon: {
        Args: {
          p_amount: number
          p_attempt: string
          p_currency: string
          p_details: Json
          p_payment: string
        }
        Returns: string
      }
      record_user_consent: {
        Args: {
          _acceptance_text: string
          _application_version?: string
          _document_type: string
          _document_version: string
          _ip?: unknown
          _locale?: string
          _related_ids?: Json
          _route?: string
          _trigger_action: string
          _user_agent?: string
        }
        Returns: string
      }
      refresh_permit_roadmap: {
        Args: {
          p_new_item_keys: string[]
          p_new_payload: Json
          p_roadmap_id: string
        }
        Returns: {
          business_type: string | null
          city: string | null
          created_at: string
          deleted_at: string | null
          id: string
          label: string | null
          refreshed_at: string | null
          result_payload: NonNullable<Json>
          roadmap_key: string
          state_code: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "saved_permit_roadmaps"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      refresh_sale_release_requirements: {
        Args: { _payment_record_id: string }
        Returns: undefined
      }
      relay_held_member_message: {
        Args: {
          p_body?: string
          p_include_attachment?: boolean
          p_message: string
          p_relayed_by?: string
          p_table: string
        }
        Returns: string
      }
      release_seller_verification_retry: {
        Args: { _user_id: string }
        Returns: undefined
      }
      remove_confirmed_spam_conversation: {
        Args: { _conversation_id: string; _sender_id: string }
        Returns: undefined
      }
      rename_permit_document: {
        Args: { p_document_id: string; p_file_name: string }
        Returns: {
          deleted_at: string | null
          file_name: string
          id: string
          item_key: string
          mime_type: string | null
          roadmap_id: string
          size_bytes: number | null
          storage_path: string
          uploaded_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "permit_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rename_permit_roadmap: {
        Args: { p_label: string; p_roadmap_id: string }
        Returns: {
          business_type: string | null
          city: string | null
          created_at: string
          deleted_at: string | null
          id: string
          label: string | null
          refreshed_at: string | null
          result_payload: NonNullable<Json>
          roadmap_key: string
          state_code: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "saved_permit_roadmaps"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      rental_checkout_fingerprint: { Args: { b: Json }; Returns: string }
      rental_period_subtotal: {
        Args: { daily: number; days: number; monthly: number; weekly: number }
        Returns: number
      }
      report_message_thread: {
        Args: { kind: string; reason: string; thread: string }
        Returns: undefined
      }
      reschedule_video_walkthrough: {
        Args: { _starts_at: string; _walkthrough_id: string }
        Returns: {
          buyer_id: string
          buyer_note: string | null
          cancelled_at: string | null
          completed_at: string | null
          conversation_id: string | null
          created_at: string
          ends_at: string
          id: string
          listing_id: string
          meeting_ended_at: string | null
          meeting_started_at: string | null
          meeting_type: string
          provider: string
          requested_topics: string[]
          seller_id: string
          starts_at: string
          status: string
          timezone_snapshot: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "video_walkthroughs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reserve_managed_relay: {
        Args: {
          p_body: string
          p_message: string
          p_review_label: string
          p_reviewer?: string
        }
        Returns: Json
      }
      reserve_partner_redemption: {
        Args: {
          p_base_cents: number
          p_code_id: string
          p_credit_cents: number
          p_gross_cents: number
          p_kind: string
          p_payment_record: string
          p_platform_fee_cents: number
          p_user: string
        }
        Returns: string
      }
      reserve_signup_phone_code: {
        Args: { actor: string; hashed_code: string; phone: string }
        Returns: string
      }
      reserve_update_action: {
        Args: { p_bucket: string; p_limit: number; p_seconds: number }
        Returns: boolean
      }
      respond_to_offer: {
        Args: {
          p_action: string
          p_counter_amount?: number
          p_message?: string
          p_offer_id: string
        }
        Returns: string
      }
      restore_permit_document: {
        Args: { p_document_id: string }
        Returns: {
          deleted_at: string | null
          file_name: string
          id: string
          item_key: string
          mime_type: string | null
          roadmap_id: string
          size_bytes: number | null
          storage_path: string
          uploaded_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "permit_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      restore_permit_roadmap: {
        Args: { p_roadmap_id: string }
        Returns: {
          business_type: string | null
          city: string | null
          created_at: string
          deleted_at: string | null
          id: string
          label: string | null
          refreshed_at: string | null
          result_payload: NonNullable<Json>
          roadmap_key: string
          state_code: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "saved_permit_roadmaps"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      review_message_safety: {
        Args: { action: string; event_id: string }
        Returns: undefined
      }
      revoke_user_consent: {
        Args: { _consent_id: string; _reason: string }
        Returns: undefined
      }
      sale_action_state: { Args: { _listing: string }; Returns: Json }
      seller_identity_badges: {
        Args: { _user_ids: string[] }
        Returns: {
          user_id: string
          verified_at: string
        }[]
      }
      seller_payment_readiness: { Args: { _seller_id: string }; Returns: Json }
      seller_paypal_ready: { Args: { _user_id: string }; Returns: boolean }
      send_marketplace_message: {
        Args: { attachment?: Json; body: string; kind: string; thread: string }
        Returns: Json
      }
      set_listing_answer_hidden: {
        Args: { p_hidden: boolean; p_question_id: string }
        Returns: undefined
      }
      set_listing_question_hidden: {
        Args: { p_hidden: boolean; p_question_id: string }
        Returns: undefined
      }
      set_message_block: {
        Args: { blocked: boolean; kind: string; thread: string }
        Returns: undefined
      }
      signup_identity_required: { Args: { actor?: string }; Returns: boolean }
      signup_phone_required: { Args: { actor?: string }; Returns: boolean }
      signup_phone_status: { Args: Record<PropertyKey, never>; Returns: Json }
      soft_delete_permit_document: {
        Args: { p_document_id: string }
        Returns: {
          deleted_at: string | null
          file_name: string
          id: string
          item_key: string
          mime_type: string | null
          roadmap_id: string
          size_bytes: number | null
          storage_path: string
          uploaded_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "permit_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      soft_delete_permit_roadmap: {
        Args: { p_roadmap_id: string }
        Returns: {
          business_type: string | null
          city: string | null
          created_at: string
          deleted_at: string | null
          id: string
          label: string | null
          refreshed_at: string | null
          result_payload: NonNullable<Json>
          roadmap_key: string
          state_code: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "saved_permit_roadmaps"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      start_account_closure_request: {
        Args: {
          p_channel: string
          p_comments: string
          p_email: string
          p_phone: string
          p_reason: string
          p_user_id: string
        }
        Returns: string
      }
      strip_contact_details: {
        Args: { t: string }
        Returns: Record<string, unknown>
      }
      submit_feedback_by_token: {
        Args: {
          _business_type: string
          _can_share: boolean
          _message: string
          _nps: number
          _rating: number
          _token: string
        }
        Returns: string
      }
      submit_general_feedback: {
        Args: {
          _can_contact?: boolean
          _can_share?: boolean
          _category?: string
          _email?: string
          _message: string
          _name?: string
          _page?: string
          _rating: number
        }
        Returns: string
      }
      submit_offer: {
        Args: {
          p_acknowledged: boolean
          p_amount: number
          p_listing_id: string
          p_message: string
          p_terms_text: string
          p_terms_version: string
        }
        Returns: string
      }
      sweep_non_public_listing_artifacts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      test_native_push: { Args: Record<PropertyKey, never>; Returns: undefined }
      unfreeze_payable_for_case: {
        Args: { _payable_id: string }
        Returns: undefined
      }
      update_asset_request_status: {
        Args: {
          new_admin_notes?: string
          new_assigned_to?: string
          new_status: string
          request_id: string
        }
        Returns: {
          admin_notes: string | null
          asset_type: string
          assigned_to: string | null
          budget_max: number | null
          budget_min: number | null
          city: string
          created_at: string
          email: string | null
          end_date: string | null
          id: string
          intent: string | null
          is_public: boolean
          listing_id: string | null
          matched_listing_id: string | null
          name: string | null
          notes: string | null
          phone: string | null
          source_page: string | null
          start_date: string | null
          state: string | null
          status: string | null
          timeline: string | null
          title: string | null
          updated_at: string
          user_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "asset_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_sale_transaction_status: {
        Args: {
          p_actor_kind?: string
          p_idempotency_key?: string
          p_last_error?: Json
          p_metadata?: Json
          p_reason?: string
          p_to_status: string
          p_transaction_id: string
        }
        Returns: {
          amount: number
          bill_of_sale_completed_at: string | null
          buyer_address1: string | null
          buyer_address2: string | null
          buyer_city: string | null
          buyer_confirmed_at: string | null
          buyer_email: string | null
          buyer_id: string
          buyer_name: string | null
          buyer_phone: string | null
          buyer_state: string | null
          buyer_zip: string | null
          carrier: string | null
          checkout_session_id: string | null
          created_at: string
          delivered_at: string | null
          delivery_address: string | null
          delivery_fee: number | null
          delivery_instructions: string | null
          estimated_delivery_date: string | null
          estimated_delivery_end: string | null
          fee_locked_at: string | null
          fee_rate_pct: number | null
          freight_checkout_session_id: string | null
          freight_cost: number | null
          freight_paid_at: string | null
          freight_payment_intent_id: string | null
          freight_payment_status: string | null
          fulfillment_type: string | null
          id: string
          invoice_required: boolean
          last_error: Json | null
          legacy_terms_unavailable: boolean
          listing_id: string
          message: string | null
          payment_intent_id: string | null
          payment_provider: Database["public"]["Enums"]["payment_provider"]
          payment_strategy: string | null
          payout_completed_at: string | null
          platform_fee: number
          pro_discount: number
          pro_fee_applied: boolean
          promo_code_id: string | null
          promo_discount: number | null
          referral_code: string | null
          seller_confirmed_at: string | null
          seller_id: string
          seller_payout: number
          shipped_at: string | null
          shipping_notes: string | null
          shipping_status: string | null
          source_offer_id: string | null
          status: string
          tax_amount: number
          tax_jurisdiction: string | null
          tax_rate_pct: number | null
          tax_source: string | null
          terms_id: string | null
          tracking_number: string | null
          tracking_url: string | null
          transfer_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "sale_transactions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      user_has_tier: {
        Args: { _min_tier: string; _user_id: string }
        Returns: boolean
      }
      vendi_save_required_documents: {
        Args: {
          p_documents: Database["public"]["Enums"]["document_type"][]
          p_listing_id: string
        }
        Returns: undefined
      }
      verify_signup_phone_code: { Args: { code: string }; Returns: Json }
      verify_update_phone: {
        Args: { p_code_hash: string; p_hash: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "host" | "shopper" | "admin"
      booking_status:
        | "pending"
        | "approved"
        | "declined"
        | "cancelled"
        | "completed"
      concierge_order_status:
        | "payment_required"
        | "intake_not_started"
        | "intake_in_progress"
        | "information_needed"
        | "listing_being_created"
        | "ready_for_seller_review"
        | "revision_requested"
        | "approved_for_publication"
        | "published"
        | "canceled"
        | "refunded"
      document_deadline_type:
        | "before_booking_request"
        | "before_approval"
        | "after_approval_deadline"
      document_status:
        | "pending"
        | "approved"
        | "rejected"
        | "under_review"
        | "waived"
      document_type:
        | "drivers_license"
        | "business_license"
        | "food_handler_certificate"
        | "safeserve_certification"
        | "health_department_permit"
        | "commercial_liability_insurance"
        | "vehicle_insurance"
        | "certificate_of_insurance"
        | "work_history_proof"
        | "prior_experience_proof"
        | "custom_requirement"
      fulfillment_type: "pickup" | "delivery" | "both" | "on_site"
      listing_category:
        | "food_truck"
        | "food_trailer"
        | "ghost_kitchen"
        | "vendor_lot"
        | "vendor_space"
        | "food_cart"
      listing_mode: "rent" | "sale"
      listing_promo_type:
        | "featured_7"
        | "featured_30"
        | "top_of_search"
        | "highlight"
        | "motivated_seller"
        | "email_campaign"
        | "social_feature"
      listing_readiness_level: "published" | "buyer_ready" | "highly_detailed"
      listing_service_order_status:
        | "awaiting_payment"
        | "paid"
        | "intake"
        | "in_progress"
        | "questions"
        | "revision"
        | "seller_review"
        | "approved"
        | "published"
        | "cancelled"
        | "refunded"
      listing_status: "draft" | "published" | "paused" | "archived"
      marketing_event_type:
        | "delivered"
        | "opened"
        | "clicked"
        | "bounced"
        | "complained"
        | "unsubscribed"
        | "sent"
        | "deferred"
      marketing_feedback_rating: "helpful" | "okay" | "not_for_me"
      marketing_send_status:
        | "draft"
        | "test_sent"
        | "test_approved"
        | "sending"
        | "sent"
        | "failed"
        | "canceled"
        | "broadcast_failed"
      monetization_billing_type:
        | "one_time"
        | "recurring"
        | "percentage"
        | "custom"
      monetization_product_category:
        | "listing_upgrade"
        | "seller_service"
        | "buyer_service"
        | "protected_sale"
        | "host_subscription"
        | "permit_upgrade"
        | "partner_service"
        | "promo_credit"
      monetization_purchase_status:
        | "pending"
        | "paid"
        | "fulfilled"
        | "refunded"
        | "failed"
        | "cancelled"
      payment_provider:
        | "stripe"
        | "paypal"
        | "manual"
        | "dwolla_future"
        | "square"
      payout_method: "paypal" | "venmo" | "cash_app" | "ach"
      payout_preference_status:
        | "not_set"
        | "pending_review"
        | "verified"
        | "needs_attention"
      paypal_payment_status:
        | "created"
        | "approved"
        | "pending"
        | "completed"
        | "declined"
        | "failed"
        | "cancelled"
        | "partially_refunded"
        | "refunded"
        | "reversed"
        | "authorized"
        | "partially_captured"
        | "authorization_voided"
        | "authorization_expired"
        | "deposit_paid_balance_due"
      protected_sale_handoff_mode: "pickup" | "delivery"
      protected_sale_status:
        | "initiated"
        | "id_verified"
        | "agreement_signed"
        | "deposit_paid"
        | "balance_authorized"
        | "handoff_scheduled"
        | "funds_released"
        | "completed"
        | "disputed"
        | "cancelled"
        | "refunded"
      seller_payout_status:
        | "awaiting_payment_confirmation"
        | "pending_release"
        | "eligible_for_review"
        | "payout_on_hold"
        | "payout_approved"
        | "payout_processing"
        | "payout_completed"
        | "payout_failed"
        | "partially_refunded"
        | "fully_refunded"
        | "disputed"
        | "reversed"
        | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["host", "shopper", "admin"],
      booking_status: [
        "pending",
        "approved",
        "declined",
        "cancelled",
        "completed",
      ],
      concierge_order_status: [
        "payment_required",
        "intake_not_started",
        "intake_in_progress",
        "information_needed",
        "listing_being_created",
        "ready_for_seller_review",
        "revision_requested",
        "approved_for_publication",
        "published",
        "canceled",
        "refunded",
      ],
      document_deadline_type: [
        "before_booking_request",
        "before_approval",
        "after_approval_deadline",
      ],
      document_status: [
        "pending",
        "approved",
        "rejected",
        "under_review",
        "waived",
      ],
      document_type: [
        "drivers_license",
        "business_license",
        "food_handler_certificate",
        "safeserve_certification",
        "health_department_permit",
        "commercial_liability_insurance",
        "vehicle_insurance",
        "certificate_of_insurance",
        "work_history_proof",
        "prior_experience_proof",
        "custom_requirement",
      ],
      fulfillment_type: ["pickup", "delivery", "both", "on_site"],
      listing_category: [
        "food_truck",
        "food_trailer",
        "ghost_kitchen",
        "vendor_lot",
        "vendor_space",
        "food_cart",
      ],
      listing_mode: ["rent", "sale"],
      listing_promo_type: [
        "featured_7",
        "featured_30",
        "top_of_search",
        "highlight",
        "motivated_seller",
        "email_campaign",
        "social_feature",
      ],
      listing_readiness_level: ["published", "buyer_ready", "highly_detailed"],
      listing_service_order_status: [
        "awaiting_payment",
        "paid",
        "intake",
        "in_progress",
        "questions",
        "revision",
        "seller_review",
        "approved",
        "published",
        "cancelled",
        "refunded",
      ],
      listing_status: ["draft", "published", "paused", "archived"],
      marketing_event_type: [
        "delivered",
        "opened",
        "clicked",
        "bounced",
        "complained",
        "unsubscribed",
        "sent",
        "deferred",
      ],
      marketing_feedback_rating: ["helpful", "okay", "not_for_me"],
      marketing_send_status: [
        "draft",
        "test_sent",
        "test_approved",
        "sending",
        "sent",
        "failed",
        "canceled",
        "broadcast_failed",
      ],
      monetization_billing_type: [
        "one_time",
        "recurring",
        "percentage",
        "custom",
      ],
      monetization_product_category: [
        "listing_upgrade",
        "seller_service",
        "buyer_service",
        "protected_sale",
        "host_subscription",
        "permit_upgrade",
        "partner_service",
        "promo_credit",
      ],
      monetization_purchase_status: [
        "pending",
        "paid",
        "fulfilled",
        "refunded",
        "failed",
        "cancelled",
      ],
      payment_provider: [
        "stripe",
        "paypal",
        "manual",
        "dwolla_future",
        "square",
      ],
      payout_method: ["paypal", "venmo", "cash_app", "ach"],
      payout_preference_status: [
        "not_set",
        "pending_review",
        "verified",
        "needs_attention",
      ],
      paypal_payment_status: [
        "created",
        "approved",
        "pending",
        "completed",
        "declined",
        "failed",
        "cancelled",
        "partially_refunded",
        "refunded",
        "reversed",
        "authorized",
        "partially_captured",
        "authorization_voided",
        "authorization_expired",
        "deposit_paid_balance_due",
      ],
      protected_sale_handoff_mode: ["pickup", "delivery"],
      protected_sale_status: [
        "initiated",
        "id_verified",
        "agreement_signed",
        "deposit_paid",
        "balance_authorized",
        "handoff_scheduled",
        "funds_released",
        "completed",
        "disputed",
        "cancelled",
        "refunded",
      ],
      seller_payout_status: [
        "awaiting_payment_confirmation",
        "pending_release",
        "eligible_for_review",
        "payout_on_hold",
        "payout_approved",
        "payout_processing",
        "payout_completed",
        "payout_failed",
        "partially_refunded",
        "fully_refunded",
        "disputed",
        "reversed",
        "cancelled",
      ],
    },
  },
} as const
