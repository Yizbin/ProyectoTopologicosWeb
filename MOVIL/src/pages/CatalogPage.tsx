import { useState } from "react";
import { spaces } from "../demo";
import { Heading } from "../components/Heading";
import { SpaceCard } from "../components/SpaceCard";
import { EmptyState } from "../components/EmptyState";

export function CatalogPage() {
  const [filter, setFilter] = useState("Todos");
  const [query, setQuery] = useState("");
  const results = spaces.filter(
    (s) =>
      (filter === "Todos" || s.type === filter) &&
      s.name.toLocaleLowerCase("es").includes(query.toLocaleLowerCase("es")),
  );
  return (
    <>
      <Heading
        back="/inicio"
        title="Elige tu espacio"
        subtitle="Sede Centro · Espacios para trabajar a tu ritmo."
      />
      <label className="search-label">
        Buscar espacio
        <input
          type="search"
          placeholder="Nombre del espacio"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <div className="chips" role="group" aria-label="Tipo de espacio">
        {["Todos", "Sala", "Cubículo", "PC"].map((type) => (
          <button
            key={type}
            aria-pressed={filter === type}
            className={filter === type ? "selected" : ""}
            onClick={() => setFilter(type)}
          >
            {type}
          </button>
        ))}
      </div>
      <div className="stack">
        {results.map((space) => (
          <SpaceCard key={space.id} space={space} />
        ))}
      </div>
      {!results.length && (
        <EmptyState
          title="No encontramos espacios"
          text="Prueba con otro nombre o tipo de espacio."
        />
      )}
    </>
  );
}
