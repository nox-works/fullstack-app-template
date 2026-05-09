export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse">
        <div className="h-8 w-8 bg-muted rounded-full"></div>
      </div>
    </div>
  );
}