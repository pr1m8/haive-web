import { login } from "./actions";
import Link from "next/link";
import { Button } from "@haive/ui"
import { Input } from "@haive/ui"
import { Label } from "@haive/ui"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Alert, AlertDescription, AlertTitle } from "@haive/ui"
import { AlertTriangle } from "lucide-react";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { Checkbox } from "@haive/ui"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; redirect?: string }>;
}) {
  // Await the searchParams to properly access properties in Next.js 15
  const params = await searchParams;
  const redirectTo = params.redirect || "/dashboard";

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Sign in</CardTitle>
          <CardDescription>
            Enter your email and password to sign in to your account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {params.error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Authentication Error</AlertTitle>
              <AlertDescription>{params.error}</AlertDescription>
            </Alert>
          )}

          {params.message && (
            <Alert>
              <AlertTitle>Information</AlertTitle>
              <AlertDescription>{params.message}</AlertDescription>
            </Alert>
          )}

          <SocialAuthButtons redirectTo={redirectTo} />

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <form className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="name@example.com"
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input id="password" name="password" type="password" required />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="remember" name="remember" />
              <label
                htmlFor="remember"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Remember me
              </label>
            </div>
            <input type="hidden" name="redirectTo" value={redirectTo} />
            <Button type="submit" formAction={login} className="w-full">
              Sign in
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="text-primary underline-offset-4 hover:underline"
            >
              Sign up
            </Link>
          </div>
          <Link
            href={process.env.NEXT_PUBLIC_LANDING_URL || "https://open-operator.io"}
            className="text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline"
          >
            ← Back to Open Operator
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
