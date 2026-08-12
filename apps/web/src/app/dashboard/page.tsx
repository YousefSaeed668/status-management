import StatusDisplay from "./_components/StatusDisplay";
import StatusControls from "./_components/StatusControls";

export default function Dashboard() {
  return (
    <div className="mx-auto w-full max-w-xl space-y-5">
      <StatusDisplay />
      <StatusControls />
    </div>
  );
}
