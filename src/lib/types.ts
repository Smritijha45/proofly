export type SocialLinks = {
  github?: string;
  linkedin?: string;
  x?: string;
  dribbble?: string;
  youtube?: string;
  calendar?: string;
};

export type ProfileTemplate = "minimal" | "editorial" | "showcase";
export type PlanType = "free" | "pro";
export type ProjectStatus = "draft" | "published";
export type TestimonialStatus = "pending" | "approved" | "rejected";
export type SubscriptionStatus =
  | "inactive"
  | "trialing"
  | "active"
  | "past_due"
  | "cancelled";

export interface Profile {
  id: string;
  username: string | null;
  full_name: string;
  headline: string;
  bio: string;
  avatar_url: string | null;
  avatar_public_id?: string | null;
  website: string | null;
  location: string | null;
  contact_email: string | null;
  social_links: SocialLinks;
  featured_skills: string[];
  template: ProfileTemplate;
  plan: PlanType;
  hide_branding: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  slug: string;
  description: string;
  problem: string;
  solution: string;
  implementation_details: string;
  outcomes: string[];
  tech_stack: string[];
  cover_image: string | null;
  screenshots: string[];
  live_url: string | null;
  github_url: string | null;
  category: string;
  status: ProjectStatus;
  is_featured: boolean;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface TestimonialRequest {
  id: string;
  user_id: string;
  project_id: string;
  client_name: string;
  client_email: string | null;
  expires_at: string;
  submitted_at: string | null;
  revoked_at: string | null;
  created_at: string;
  project?: Pick<Project, "id" | "title" | "slug">;
}

export interface Testimonial {
  id: string;
  user_id: string;
  project_id: string;
  request_id: string | null;
  client_name: string;
  client_role: string;
  company: string;
  client_email: string | null;
  feedback: string;
  status: TestimonialStatus;
  created_at: string;
  updated_at: string;
  project?: Pick<Project, "id" | "title" | "slug">;
}

export interface PublicTestimonial {
  id: string;
  user_id: string;
  project_id: string;
  client_name: string;
  client_role: string;
  company: string;
  feedback: string;
  status: "approved";
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan: PlanType;
  status: SubscriptionStatus;
  provider: "razorpay";
  provider_customer_id: string | null;
  provider_subscription_id: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfileEvent {
  id: string;
  profile_id: string;
  project_id: string | null;
  event_type: "profile_view" | "project_view" | "link_click";
  created_at: string;
}

export interface SampleCaseStudy {
  slug: string;
  title: string;
  authorName: string;
  authorRole: string;
  category: string;
  timeline: string;
  description: string;
  coverImage: string;
  techStack: string[];
  problem: string;
  solution: string;
  implementationDetails: string;
  outcomes: string[];
  sampleQuote: {
    text: string;
    author: string;
    role: string;
    company: string;
  };
}
