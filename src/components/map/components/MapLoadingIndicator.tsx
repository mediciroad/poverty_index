interface MapLoadingIndicatorProps {
  loading: boolean;
}

export const MapLoadingIndicator = ({ loading }: MapLoadingIndicatorProps) => {
  if (!loading) return null;

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/50">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );
};