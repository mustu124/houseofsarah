import Link from "next/link";

export default function CategoryFilters({ categories, active }) {
  return (
    <nav className="filters" aria-label="Filter by category">
      <Link prefetch={false} href="/shop" className={`chip${active === "all" ? " is-active" : ""}`}>
        All
      </Link>
      {categories.map((c) => (
        <Link prefetch={false} key={c.slug} href={`/category/${c.slug}`} className={`chip${active === c.slug ? " is-active" : ""}`}>
          {c.name}
        </Link>
      ))}
    </nav>
  );
}
