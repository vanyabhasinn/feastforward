import { AuthForm } from "../AuthForm";

export default function AuthFormExample() {
  return (
    <div className="p-4 flex items-center justify-center min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/20">
      <AuthForm mode="register" />
    </div>
  );
}
