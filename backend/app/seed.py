from sqlalchemy import select

from .database import Base, SessionLocal, engine
from .models import Genre, Movie, User
from .security import hash_password


GENRES = {
    "action": "Action",
    "adventure": "Adventure",
    "animation": "Animation",
    "crime": "Crime",
    "drama": "Drama",
    "mystery": "Mystery",
    "sci-fi": "Sci-Fi",
    "thriller": "Thriller",
}

IMAGE_BASE = "https://image.tmdb.org/t/p"

SAMPLE_MOVIES = [
    {
        "title": "Inception",
        "slug": "inception",
        "description": "A mind-bending heist thriller where dreams become the battlefield.",
        "synopsis": "A skilled extractor gets one last chance at redemption by planting an idea inside a target's subconscious.",
        "poster_url": f"{IMAGE_BASE}/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/s3TBrRGB1iav7gFOCNx3H31MoES.jpg",
        "release_year": 2010,
        "runtime_minutes": 148,
        "maturity_rating": "PG-13",
        "average_rating": 8.8,
        "rating_count": 2140,
        "popularity": 98,
        "featured": True,
        "genre_slugs": ["sci-fi", "thriller", "action"],
    },
    {
        "title": "The Dark Knight",
        "slug": "the-dark-knight",
        "description": "Batman faces a criminal force that turns Gotham's order into chaos.",
        "synopsis": "A masked vigilante, a principled prosecutor, and a relentless agent of chaos collide in Gotham City.",
        "poster_url": f"{IMAGE_BASE}/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
        "release_year": 2008,
        "runtime_minutes": 152,
        "maturity_rating": "PG-13",
        "average_rating": 9.0,
        "rating_count": 2510,
        "popularity": 96,
        "featured": False,
        "genre_slugs": ["action", "crime", "drama"],
    },
    {
        "title": "Interstellar",
        "slug": "interstellar",
        "description": "A desperate journey through space searches for humanity's future.",
        "synopsis": "Explorers travel beyond the galaxy while a family on Earth holds onto hope across time.",
        "poster_url": f"{IMAGE_BASE}/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg",
        "release_year": 2014,
        "runtime_minutes": 169,
        "maturity_rating": "PG-13",
        "average_rating": 8.7,
        "rating_count": 1984,
        "popularity": 94,
        "featured": False,
        "genre_slugs": ["sci-fi", "drama", "adventure"],
    },
    {
        "title": "The Matrix",
        "slug": "the-matrix",
        "description": "A hacker discovers that reality is only the surface of a deeper war.",
        "synopsis": "Neo follows a cryptic signal into a hidden world where machines control human perception.",
        "poster_url": f"{IMAGE_BASE}/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg",
        "release_year": 1999,
        "runtime_minutes": 136,
        "maturity_rating": "R",
        "average_rating": 8.7,
        "rating_count": 1888,
        "popularity": 91,
        "featured": False,
        "genre_slugs": ["sci-fi", "action"],
    },
    {
        "title": "Dune: Part Two",
        "slug": "dune-part-two",
        "description": "A desert prince rises into myth as war spreads across Arrakis.",
        "synopsis": "Paul Atreides joins the Fremen and faces the cost of destiny, revenge, and power.",
        "poster_url": f"{IMAGE_BASE}/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
        "release_year": 2024,
        "runtime_minutes": 166,
        "maturity_rating": "PG-13",
        "average_rating": 8.5,
        "rating_count": 1325,
        "popularity": 100,
        "featured": False,
        "genre_slugs": ["sci-fi", "adventure", "drama"],
    },
    {
        "title": "Blade Runner 2049",
        "slug": "blade-runner-2049",
        "description": "A replicant detective uncovers a secret that could fracture society.",
        "synopsis": "Officer K follows a buried clue into the ruins of memory, identity, and power.",
        "poster_url": f"{IMAGE_BASE}/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/sAtoMqDVhNDQBc3QJL3RF6hlhGq.jpg",
        "release_year": 2017,
        "runtime_minutes": 164,
        "maturity_rating": "R",
        "average_rating": 8.0,
        "rating_count": 1203,
        "popularity": 88,
        "featured": False,
        "genre_slugs": ["sci-fi", "drama", "mystery"],
    },
    {
        "title": "Arrival",
        "slug": "arrival",
        "description": "A linguist races to understand visitors whose language reshapes time.",
        "synopsis": "When alien ships appear across Earth, communication becomes humanity's highest-stakes weapon.",
        "poster_url": f"{IMAGE_BASE}/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/yIZ1xendyqKvY3FGeeUYUd5X9Mm.jpg",
        "release_year": 2016,
        "runtime_minutes": 116,
        "maturity_rating": "PG-13",
        "average_rating": 7.9,
        "rating_count": 1020,
        "popularity": 82,
        "featured": False,
        "genre_slugs": ["sci-fi", "drama", "mystery"],
    },
    {
        "title": "Mad Max: Fury Road",
        "slug": "mad-max-fury-road",
        "description": "A high-speed survival chase tears across a brutal desert wasteland.",
        "synopsis": "Furiosa and Max fight for freedom against a warlord's convoy of fire and steel.",
        "poster_url": f"{IMAGE_BASE}/w500/hA2ple9q4qnwxp3hKVNhroipsir.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/phszHPFVhPHhMZgo0fWTKBDQsJA.jpg",
        "release_year": 2015,
        "runtime_minutes": 121,
        "maturity_rating": "R",
        "average_rating": 8.1,
        "rating_count": 1444,
        "popularity": 90,
        "featured": False,
        "genre_slugs": ["action", "adventure", "thriller"],
    },
    {
        "title": "Spider-Man: Into the Spider-Verse",
        "slug": "spider-man-into-the-spider-verse",
        "description": "A new Spider-Man discovers a multiverse full of impossible allies.",
        "synopsis": "Miles Morales learns heroism from a fractured team of Spider-people across dimensions.",
        "poster_url": f"{IMAGE_BASE}/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/6P3c80EOm7BodndGBUAJHHsHKrp.jpg",
        "release_year": 2018,
        "runtime_minutes": 117,
        "maturity_rating": "PG",
        "average_rating": 8.4,
        "rating_count": 1501,
        "popularity": 89,
        "featured": False,
        "genre_slugs": ["animation", "action", "adventure"],
    },
    {
        "title": "Parasite",
        "slug": "parasite",
        "description": "Two families become tangled in a sharp, dark class thriller.",
        "synopsis": "A struggling family infiltrates a wealthy household, exposing buried tension and fragile illusions.",
        "poster_url": f"{IMAGE_BASE}/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg",
        "release_year": 2019,
        "runtime_minutes": 132,
        "maturity_rating": "R",
        "average_rating": 8.5,
        "rating_count": 1375,
        "popularity": 86,
        "featured": False,
        "genre_slugs": ["drama", "thriller"],
    },
    {
        "title": "Oppenheimer",
        "slug": "oppenheimer",
        "description": "A scientist's ambition changes history and fractures his own legacy.",
        "synopsis": "J. Robert Oppenheimer leads a race into the atomic age and faces the consequences afterward.",
        "poster_url": f"{IMAGE_BASE}/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg",
        "release_year": 2023,
        "runtime_minutes": 181,
        "maturity_rating": "R",
        "average_rating": 8.3,
        "rating_count": 1612,
        "popularity": 93,
        "featured": False,
        "genre_slugs": ["drama"],
    },
    {
        "title": "Everything Everywhere All at Once",
        "slug": "everything-everywhere-all-at-once",
        "description": "A laundromat owner becomes the unlikely center of the multiverse.",
        "synopsis": "Evelyn Wang jumps across lives to save her family, her business, and existence itself.",
        "poster_url": f"{IMAGE_BASE}/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg",
        "backdrop_url": f"{IMAGE_BASE}/w1280/9bbxqz1iPEfZN9Xi2ZjJhkp5JRo.jpg",
        "release_year": 2022,
        "runtime_minutes": 140,
        "maturity_rating": "R",
        "average_rating": 7.8,
        "rating_count": 1266,
        "popularity": 84,
        "featured": False,
        "genre_slugs": ["sci-fi", "adventure", "drama"],
    },
]


def seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        genres_by_slug: dict[str, Genre] = {}
        for slug, name in GENRES.items():
            genre = db.scalar(select(Genre).where(Genre.slug == slug))
            if genre is None:
                genre = Genre(name=name, slug=slug)
                db.add(genre)
            genres_by_slug[slug] = genre

        for item in SAMPLE_MOVIES:
            movie = db.scalar(select(Movie).where(Movie.slug == item["slug"]))
            if movie is None:
                movie = Movie(slug=item["slug"], title=item["title"])
                db.add(movie)

            for key, value in item.items():
                if key != "genre_slugs":
                    setattr(movie, key, value)
            movie.genres = [genres_by_slug[slug] for slug in item["genre_slugs"]]

        demo = db.scalar(select(User).where(User.username == "demo"))
        if demo is None:
            db.add(User(username="demo", email="demo@example.com", hashed_password=hash_password("demo1234")))

        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
    print("Seeded movie catalog and demo user.")
