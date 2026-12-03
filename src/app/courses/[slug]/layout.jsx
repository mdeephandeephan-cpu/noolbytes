import { COURSES } from '../../../data/mockData';

export async function generateMetadata({ params }) {
  const slug = params?.slug;
  const course = COURSES.find((c) => c.slug === slug || c.id === slug);
  if (!course) {
    return {
      title: 'Course Details',
      description: 'Explore NOOLBYTES hands-on technology courses.'
    };
  }
  return {
    title: `${course.title} Course`,
    description: course.shortDescription || course.overview,
    alternates: { canonical: `/courses/${course.slug || course.id}` }
  };
}

export default function CourseDetailLayout({ children }) {
  return children;
}
