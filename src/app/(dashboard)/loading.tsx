export default function DashboardLoading() {
  return (
    <div className="p-8">
      <div className="animate-pulse">
        <div className="h-8 bg-muted rounded w-48 mb-8"></div>
        <div className="grid gap-4 md:grid-cols-3 mb-8">
          <div className="h-32 bg-muted rounded-lg"></div>
          <div className="h-32 bg-muted rounded-lg"></div>
          <div className="h-32 bg-muted rounded-lg"></div>
        </div>
        <div className="h-64 bg-muted rounded-lg"></div>
      </div>
    </div>
  );
}