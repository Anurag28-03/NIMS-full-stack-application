import SignupForm from './signupForm';

export default function SuperadminPanel() {
  return (
    <div className="space-y-6">
      <div className="p-4 border rounded bg-white">
        <h3 className="font-semibold mb-3">Register New User / Admin</h3>
        <SignupForm />
      </div>
    </div>
  );
}
