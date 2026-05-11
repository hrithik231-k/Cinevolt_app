type MovieCardProps = {
  title: string;
  genre: string;
  rating: number;
};

export default function MovieCard({ title, genre, rating }: MovieCardProps) {
  return (
    <div className="bg-gray-800 rounded-xl p-5 shadow-md hover:shadow-xl transition-shadow w-64">
      <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
      <p className="text-gray-400 mb-4">{genre}</p>
      <div className="flex justify-between items-center">
        <span className="text-yellow-400 font-bold">★ {rating}/10</span>
        <button className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded-md text-sm">
          Rate
        </button>
      </div>
    </div>
  );
}