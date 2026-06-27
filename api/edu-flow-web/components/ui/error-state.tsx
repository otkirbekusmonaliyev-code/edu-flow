interface Props {
  message?: string;
}

export default function ErrorState({
  message = 'Something went wrong',
}: Props) {
  return (
    <div className="text-center py-12 text-red-600 font-medium">
      {message}
    </div>
  );
}