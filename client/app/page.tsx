"use client";

import { useEffect, useState } from "react";
import UrbanStayPage from "../components/home/UrbanStayPage";
import UrbanStayLoader from "../components/layout/UrbanStayLoader";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsLoading(false), 2300);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <>
      {isLoading && <UrbanStayLoader />}
      <UrbanStayPage />
    </>
  );
}