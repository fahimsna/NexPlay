import { Link } from "react-router-dom";
import { HiStar, HiPlay } from "react-icons/hi2";

const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL;

const NO_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="750"><rect width="100%" height="100%" fill="#2b2f36"/><text x="50%" y="50%" fill="#9ca3af" font-family="sans-serif" font-size="32" text-anchor="middle">No Image</text></svg>',
  );

function EntertainmentCard({ movie }) {
  const title = movie.title || movie.name;

  // TMDB mixed results use media_type.
  // TV results from the Series page normally have `name`.
  const mediaType = movie.media_type || (movie.name ? "tv" : "movie");

  const rating = movie.vote_average || 0;

  const image = movie.poster_path
    ? `${IMAGE_BASE_URL}${movie.poster_path}`
    : NO_IMAGE;

  return (
    <div
      className="
        group
        overflow-hidden
        rounded-3xl
        bg-[#24272D]
        border
        border-white/10
        hover:border-[#D4A017]
        transition-all
        duration-300
        hover:-translate-y-2
      "
    >
      {/* Poster */}

      <Link
        to={`/details/${mediaType}/${movie.id}`}
        aria-label={`View details for ${title}`}
        className="
          relative
          block
          aspect-[2/3]
          overflow-hidden
        "
      >
        <img
          src={image}
          alt={title}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = NO_IMAGE;
          }}
          className="
            w-full
            h-full
            object-cover
            group-hover:scale-110
            transition-transform
            duration-500
          "
        />

        {/* Gradient */}

        <div
          className="
            absolute
            inset-0
            bg-linear-to-t
            from-[#17191D]
            via-transparent
            to-transparent
          "
        />

        {/* Rating */}

        <div
          className="
            absolute
            top-4
            right-4
            flex
            items-center
            gap-1
            px-3
            py-1
            rounded-full
            bg-black/60
            backdrop-blur-md
            text-sm
            border
            border-white/10
          "
        >
          <HiStar className="text-[#D4A017]" />

          <span>{rating.toFixed(1)}</span>
        </div>

        {/* Details Button */}

        <span
          className="
            absolute
            bottom-5
            left-1/2
            -translate-x-1/2
            flex
            items-center
            gap-2
            px-6
            py-3
            rounded-full
            bg-[#D4A017]
            text-[#17191D]
            font-semibold
            opacity-0
            group-hover:opacity-100
            transition
          "
        >
          <HiPlay />
          Details
        </span>
      </Link>

      {/* Content */}

      <div className="p-5">
        <h2
          className="
            text-xl
            font-bold
            text-white
            line-clamp-1
          "
        >
          {title}
        </h2>

        <p
          className="
            mt-3
            text-sm
            text-gray-400
            line-clamp-3
          "
        >
          {movie.overview || "No description available."}
        </p>

        <div
          className="
            mt-5
            flex
            justify-between
            items-center
            text-sm
          "
        >
          <span className="text-gray-400">
            {movie.release_date || movie.first_air_date || "Coming Soon"}
          </span>

          <span className="text-[#D4A017] font-semibold">
            {movie.vote_count || 0} Votes
          </span>
        </div>
      </div>
    </div>
  );
}

export default EntertainmentCard;
