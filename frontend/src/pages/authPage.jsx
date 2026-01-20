import AuthCard from "../components/authCard";
import LoginForm from "../components/loginForm";

export default function AuthPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
      <AuthCard title={"Login"}>
        <LoginForm />
      </AuthCard>
    </div>
  );
}