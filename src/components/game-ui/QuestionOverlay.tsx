import { Overlay } from "./Overlay";

interface QuestionOverlayProps {
  pergunta: string;
  opcoes: string[];
  area: number;
  backgroundImage: string;
  isFinalQuestion?: boolean;
  headline?: string;
  onAnswer: (answerIndex: number) => void;
}

export function QuestionOverlay({
  pergunta,
  opcoes,
  area,
  backgroundImage,
  isFinalQuestion,
  headline,
  onAnswer,
}: QuestionOverlayProps) {
  return (
    <Overlay transparent blur>
      <div
        className="question-box"
        style={{
          backgroundImage: `linear-gradient(rgba(22, 11, 40, 0.74), rgba(22, 11, 40, 0.84)), url(${backgroundImage})`,
        }}
      >
        <img
          className="question-box__card"
          src={
            isFinalQuestion
              ? "/imagens/quiz-final-card-romantic.png"
              : "/imagens/romantic-question-card.png"
          }
          alt="Card romântico"
        />

        {headline && (
          <p className="question-box__headline">{headline}</p>
        )}

        <p className="question-box__area">
          Pergunta surpresa da Área {area}
        </p>

        {isFinalQuestion && (
          <p className="question-box__final-tag">
            PERGUNTA FINAL • VALENDO MINI COOPER 🚗
          </p>
        )}

        <h3 className="question-box__title">
          {pergunta}
        </h3>

        <div className="question-box__options">
          {opcoes.map((opcao, index) => (
            <button
              key={opcao}
              className="question-box__option"
              onClick={() => onAnswer(index)}
            >
              {opcao}
            </button>
          ))}
        </div>
      </div>
    </Overlay>
  );
}