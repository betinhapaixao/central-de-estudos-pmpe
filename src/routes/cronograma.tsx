import { createFileRoute } from "@tanstack/react-router";
import { StudyApp } from "@/components/study/study-app";
export const Route = createFileRoute("/cronograma")({
  head: () => ({
    meta: [
      { title: "Cronograma | Central de Estudos PMPE" },
      {
        name: "description",
        content:
          "Cronograma: acompanhe sua preparação para o concurso da Polícia Militar de Pernambuco.",
      },
      { property: "og:title", content: "Cronograma | Central de Estudos PMPE" },
      {
        property: "og:description",
        content: "Cronograma: sua dedicação e evolução para o concurso da PMPE em um só lugar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <StudyApp view="schedule" />;
}
