import Layout from "./components/Layout"; // Import the Layout component
import Home from "./home"; // Import the Home component
import { buildHomeMetadata } from "./seo/home-metadata";

export const metadata = buildHomeMetadata("uk");

export default function Page() {

  return (
    <Layout>
      {/* Your page-specific content */}
      <Home />
    </Layout>


  );
}
