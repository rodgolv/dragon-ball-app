import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Pagination,
  Spinner,
  Alert,
  Form,
  Button,
  InputGroup,
} from "react-bootstrap";
import CharacterCard from "./CharacterCard";

export default function App() {
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState({ currentPage: 1, totalPages: 1 });

  // Nuevos estados para el buscador
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // Función modificada para aceptar un parámetro de búsqueda
  const fetchCharacters = async (page = 1, search = "") => {
    setLoading(true);
    setError(null); // Limpiamos errores previos

    try {
      // Determinamos la URL dependiendo de si estamos buscando o paginando
      const url = search
        ? `https://dragonball-api.com/api/characters?name=${search}`
        : `https://dragonball-api.com/api/characters?page=${page}&limit=8`;

      const response = await fetch(url);

      // La API lanza un 404 si el personaje no existe
      if (response.status === 404) {
        setCharacters([]);
        setIsSearching(true);
        setLoading(false);
        return;
      }

      if (!response.ok) throw new Error("Error al conectar con la API");

      const data = await response.json();

      if (search) {
        // La API devuelve un arreglo cuando buscas por nombre
        setCharacters(Array.isArray(data) ? data : [data]);
        setIsSearching(true);
      } else {
        // Respuesta normal paginada
        setCharacters(data.items);
        setMeta({
          currentPage: data.meta.currentPage,
          totalPages: data.meta.totalPages,
        });
        setIsSearching(false);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Efecto que maneja la paginación normal (solo si no estamos buscando)
  useEffect(() => {
    if (!isSearching) {
      fetchCharacters(meta.currentPage);
    }
  }, [meta.currentPage, isSearching]);

  // Manejador del formulario de búsqueda
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim() === "") {
      handleClearSearch();
    } else {
      fetchCharacters(1, searchTerm);
    }
  };

  // Limpiar la búsqueda y volver a la lista general
  const handleClearSearch = () => {
    setSearchTerm("");
    setIsSearching(false);
    fetchCharacters(1); // Volvemos a la página 1
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= meta.totalPages) {
      setMeta((prev) => ({ ...prev, currentPage: newPage }));
    }
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Header Fijo con Buscador */}
      <header
        className="sticky-top bg-dark bg-opacity-75 py-3 shadow-sm"
        style={{ zIndex: 1000, backdropFilter: "blur(10px)" }}
      >
        <Container className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
          <h1
            className="m-0 fw-bold text-white display-6"
            style={{ letterSpacing: "1px" }}
          >
            Universo Dragon Ball
          </h1>

          {/* Formulario de búsqueda */}
          <Form
            onSubmit={handleSearch}
            className="w-100"
            style={{ maxWidth: "400px" }}
          >
            <InputGroup>
              <Form.Control
                type="text"
                placeholder="Buscar personaje (ej. Goku)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-light"
              />
              <Button variant="warning" type="submit" className="fw-bold">
                Buscar
              </Button>
              {isSearching && (
                <Button
                  variant="danger"
                  onClick={handleClearSearch}
                  title="Limpiar búsqueda"
                >
                  ✕
                </Button>
              )}
            </InputGroup>
          </Form>
        </Container>
      </header>

      <Container className="py-5">
        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <div className="d-flex justify-content-center my-5">
            <Spinner animation="border" role="status" variant="warning">
              <span className="visually-hidden">Cargando...</span>
            </Spinner>
          </div>
        ) : (
          <>
            {characters.length === 0 ? (
              <Alert variant="warning" className="text-center">
                No se encontró ningún personaje con ese nombre.
              </Alert>
            ) : (
              <Row xs={1} md={2} lg={4} className="g-4 mb-4">
                {characters.map((char) => (
                  <Col key={char.id}>
                    <CharacterCard character={char} />
                  </Col>
                ))}
              </Row>
            )}

            {/* Ocultamos la paginación si estamos en modo búsqueda */}
            {!isSearching && characters.length > 0 && (
              <div className="d-flex justify-content-center mt-5">
                <Pagination>
                  <Pagination.First
                    onClick={() => handlePageChange(1)}
                    disabled={meta.currentPage === 1}
                  />
                  <Pagination.Prev
                    onClick={() => handlePageChange(meta.currentPage - 1)}
                    disabled={meta.currentPage === 1}
                  />

                  <Pagination.Item active>{meta.currentPage}</Pagination.Item>

                  <Pagination.Next
                    onClick={() => handlePageChange(meta.currentPage + 1)}
                    disabled={meta.currentPage === meta.totalPages}
                  />
                  <Pagination.Last
                    onClick={() => handlePageChange(meta.totalPages)}
                    disabled={meta.currentPage === meta.totalPages}
                  />
                </Pagination>
              </div>
            )}
          </>
        )}
      </Container>
    </div>
  );
}
