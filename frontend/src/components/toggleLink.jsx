export default function ToggleLink({ isLogin, onToggle }) {
  return (
    <p className="mt-6 text-center text-gray-600">
      {isLogin ? "Don't have an account?" : "Already have an account?"}
      <button
        onClick={onToggle}
        className="ml-2 text-indigo-500 font-semibold hover:underline"
      >
        {isLogin ? "Sign Up" : "Login"}
      </button>
    </p>
  );
}