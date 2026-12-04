import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import WordCard from './WordCard';
import SectionHeading from './SectionHeading';

export default function CategorySection({ category }) {
  if (!category.words?.length) return null;
  return (
    <section className="section" id={category.slug} aria-label={category.name}>
      <SectionHeading
        title={category.name}
        subtitle={category.description}
        image={category.image}
        action={
          category.wordCount > category.words.length && (
            <Link to={`/categories/${category.slug}`} className="link">
              See all {category.wordCount} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )
        }
      />
      <div className="card-grid">
        {category.words.map((word) => (
          <WordCard key={word._id} word={word} />
        ))}
      </div>
    </section>
  );
}
