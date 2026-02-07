export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      tours: {
        Row: {
          id: string
          slug: string
          title: string
          tagline: string | null
          description: string | null
          price: number
          duration: string | null
          group_size: string | null
          tour_type: string | null
          images: string[]
          overview: Json
          highlights: string[]
          itinerary: Json
          inclusions: Json
          pricing_details: Json
          meta: Json
          featured_reviews: Json
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          tagline?: string | null
          description?: string | null
          price?: number
          duration?: string | null
          group_size?: string | null
          tour_type?: string | null
          images?: string[]
          overview?: Json
          highlights?: string[]
          itinerary?: Json
          inclusions?: Json
          pricing_details?: Json
          meta?: Json
          featured_reviews?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          tagline?: string | null
          description?: string | null
          price?: number
          duration?: string | null
          group_size?: string | null
          tour_type?: string | null
          images?: string[]
          overview?: Json
          highlights?: string[]
          itinerary?: Json
          inclusions?: Json
          pricing_details?: Json
          meta?: Json
          featured_reviews?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      destinations: {
        Row: {
          id: string
          slug: string
          name: string
          image: string
          price: number
          subtitle?: string | null
          duration?: string | null
          best_time?: string | null
          group_size?: string | null
          rating?: number
          review_count?: number
          content: Json
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          image: string
          price: number
          subtitle?: string | null
          duration?: string | null
          best_time?: string | null
          group_size?: string | null
          rating?: number
          review_count?: number
          content?: Json
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          image?: string
          price?: number
          subtitle?: string | null
          duration?: string | null
          best_time?: string | null
          group_size?: string | null
          rating?: number
          review_count?: number
          content?: Json
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      sections: {
        Row: {
          id: string
          title: string
          subtitle: string | null
          type: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          title: string
          subtitle?: string | null
          type?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          subtitle?: string | null
          type?: string
          created_at?: string
          updated_at?: string
        }
      }
      section_items: {
        Row: {
          id: string
          section_id: string
          tour_id: string
          sort_order: number
          override_title: string | null
          override_image: string | null
          override_price: string | null
          override_slug: string | null
          created_at: string
        }
        Insert: {
          id?: string
          section_id: string
          tour_id: string
          sort_order?: number
          override_title?: string | null
          override_image?: string | null
          override_price?: string | null
          override_slug?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          section_id?: string
          tour_id?: string
          sort_order?: number
          override_title?: string | null
          override_image?: string | null
          override_price?: string | null
          override_slug?: string | null
          created_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          id: string
          name: string
          location: string | null
          rating: number
          comment: string
          avatar_url: string | null
          is_featured: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          location?: string | null
          rating?: number
          comment: string
          avatar_url?: string | null
          is_featured?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          location?: string | null
          rating?: number
          comment?: string
          avatar_url?: string | null
          is_featured?: boolean
          created_at?: string
        }
      }
      enquiries: {
        Row: {
          id: string
          tour_id: string | null
          customer_name: string
          email: string
          phone: string | null
          message: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tour_id?: string | null
          customer_name: string
          email: string
          phone?: string | null
          message?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tour_id?: string | null
          customer_name?: string
          email?: string
          phone?: string | null
          message?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
