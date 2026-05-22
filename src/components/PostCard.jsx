export default function PostCard({ post }) {
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col h-full">
      <div className="aspect-[16/10] overflow-hidden bg-gray-100 relative">
        {post.imageUrl ? (
          <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <span className="material-symbols-rounded text-4xl">article</span>
          </div>
        )}
        <div className="absolute top-4 left-4">
          <span className="bg-white/90 backdrop-blur-sm text-[#a5541f] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Artículo
          </span>
        </div>
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#c26a2e] transition-colors line-clamp-2">{post.title}</h3>
        <p className="text-gray-600 text-sm leading-relaxed mb-6 line-clamp-3 flex-grow">{post.excerpt}</p>
        <div className="flex items-center text-[#c26a2e] font-semibold text-sm">
          <span>Leer más</span>
          <span className="material-symbols-rounded text-sm ml-1 group-hover:translate-x-1 transition-transform">arrow_forward</span>
        </div>
      </div>
    </div>
  );
}
