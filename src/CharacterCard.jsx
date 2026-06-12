import { Card } from "react-bootstrap";

export default function CharacterCard({ character }) {
  return (
    <Card className="h-100 shadow-sm bg-dark text-white border-secondary">
      <div className="text-center p-3" style={{ height: "250px" }}>
        <Card.Img
          variant="top"
          src={character.image}
          alt={character.name}
          style={{ maxHeight: "100%", width: "auto", objectFit: "contain" }}
        />
      </div>
      <Card.Body className="d-flex flex-column">
        <Card.Title className="text-warning fs-4 fw-bold">
          {character.name}
        </Card.Title>
        <Card.Subtitle className="mb-3 text-light">
          <strong>Ki:</strong> {character.ki}
        </Card.Subtitle>
        <Card.Text
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 4,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {character.description}
        </Card.Text>
      </Card.Body>
    </Card>
  );
}
