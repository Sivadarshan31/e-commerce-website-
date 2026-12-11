export default function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="h-7 w-7 rounded-full border-2 border-[#E7E5E0] border-t-[#18181B] animate-spin" />
      <p className="mt-3 text-sm text-[#71717A]">{message}</p>
    </div>
  );
}
