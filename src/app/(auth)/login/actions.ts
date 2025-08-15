"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Invalid email address").min(1, "Email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const signupSchema = z.object({
  email: z.string().email("Invalid email address").min(1, "Email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address").min(1, "Email is required"),
});

const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(8, "Password confirmation is required"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export async function login(formData: FormData) {
  const supabase = await createClient();

  const rawData = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  // Validate input data
  const validationResult = loginSchema.safeParse(rawData);
  if (!validationResult.success) {
    const errors = validationResult.error.errors.map(err => err.message).join(", ");
    return redirect(`/login?error=${encodeURIComponent(errors)}`);
  }

  const data = validationResult.data;
  const remember = formData.get("remember") === "on";
  const redirectTo = (formData.get("redirectTo") as string) || "/dashboard";

  const { error } = await supabase.auth.signInWithPassword({
    ...data,
    // Note: Supabase doesn't support custom expiresIn for signInWithPassword
    // Session duration is controlled by Supabase project settings
  });

  if (error) {
    return redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  return redirect(redirectTo);
}

export async function signup(formData: FormData) {
  const supabase = await createClient();

  const rawData = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  // Validate input data
  const validationResult = signupSchema.safeParse(rawData);
  if (!validationResult.success) {
    const errors = validationResult.error.errors.map(err => err.message).join(", ");
    return redirect(`/signup?error=${encodeURIComponent(errors)}`);
  }

  const data = validationResult.data;

  const { error } = await supabase.auth.signUp({
    ...data,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback?redirect_to=/dashboard`,
    },
  });

  if (error) {
    return redirect(`/signup?error=${encodeURIComponent(error.message)}`);
  }

  return redirect("/login?message=Check your email to confirm your account");
}

export async function forgotPasswordAction(formData: FormData) {
  const rawData = {
    email: formData.get("email")?.toString() || "",
  };

  // Validate input data
  const validationResult = forgotPasswordSchema.safeParse(rawData);
  if (!validationResult.success) {
    const errors = validationResult.error.errors.map(err => err.message).join(", ");
    return redirect(`/forgot-password?error=${encodeURIComponent(errors)}`);
  }

  const { email } = validationResult.data;
  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?redirect_to=/reset-password`,
  });

  if (error) {
    console.error(error.message);
    return redirect("/forgot-password?error=Could not reset password");
  }

  return redirect(
    "/forgot-password?message=Check your email for a link to reset your password.",
  );
}

export async function resetPasswordAction(formData: FormData) {
  const supabase = await createClient();

  const rawData = {
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
  };

  // Validate input data
  const validationResult = resetPasswordSchema.safeParse(rawData);
  if (!validationResult.success) {
    const errors = validationResult.error.errors.map(err => err.message).join(", ");
    return redirect(`/reset-password?error=${encodeURIComponent(errors)}`);
  }

  const { password } = validationResult.data;

  const { error } = await supabase.auth.updateUser({
    password: password,
  });

  if (error) {
    return redirect("/reset-password?error=Password update failed");
  }

  return redirect("/dashboard?message=Password updated successfully");
}
