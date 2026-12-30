import { Layout } from './components/Layout';
import { RouterProvider, useRouter } from './components/Router';
import { HomePage } from './pages/HomePage';
import { ImageToPdfPage } from './pages/tools/ImageToPdfPage';
import { PdfToWordPage } from './pages/tools/PdfToWordPage';
import { WordToPdfPage } from './pages/tools/WordToPdfPage';
import { PdfToImagesPage } from './pages/tools/PdfToImagesPage';
import { MergePdfPage } from './pages/tools/MergePdfPage';
import { SplitPdfPage } from './pages/tools/SplitPdfPage';
import { CompressPdfPage } from './pages/tools/CompressPdfPage';
import { RotatePdfPage } from './pages/tools/RotatePdfPage';
import { OrganizePagesPage } from './pages/tools/OrganizePagesPage';
import { AddPageNumbersPage } from './pages/tools/AddPageNumbersPage';
import { HowToUsePage } from './pages/HowToUsePage';
import { FaqPage } from './pages/FaqPage';
import { AboutPage } from './pages/AboutPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

function RouteSwitch() {
  const { pathname } = useRouter();

  switch (pathname) {
    case '/':
      return <HomePage />;
    case '/image-to-pdf':
      return <ImageToPdfPage />;
    case '/pdf-to-word':
      return <PdfToWordPage />;
    case '/word-to-pdf':
      return <WordToPdfPage />;
    case '/pdf-to-images':
      return <PdfToImagesPage />;
    case '/merge-pdf':
      return <MergePdfPage />;
    case '/split-pdf':
      return <SplitPdfPage />;
    case '/compress-pdf':
      return <CompressPdfPage />;
    case '/rotate-pdf':
      return <RotatePdfPage />;
    case '/organize-pages':
      return <OrganizePagesPage />;
    case '/add-page-numbers':
      return <AddPageNumbersPage />;
    case '/how-to-use':
      return <HowToUsePage />;
    case '/faq':
      return <FaqPage />;
    case '/about':
      return <AboutPage />;
    case '/privacy-policy':
      return <PrivacyPolicyPage />;
    case '/contact':
      return <ContactPage />;
    default:
      return <NotFoundPage />;
  }
}

export default function App() {
  return (
    <RouterProvider>
      <Layout>
        <RouteSwitch />
      </Layout>
    </RouterProvider>
  );
}
