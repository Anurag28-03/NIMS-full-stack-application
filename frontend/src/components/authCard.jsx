export default function AuthCard({ children, title }) {
  return (
    <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-lg transform transition-all duration-500 hover:scale-105">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
        {title}
      </h2>
      {children}
    </div>
  );
}