import { useState } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";

const pieceValues = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

function evaluateBoard(game) {
  let total = 0;

  game.board().forEach((row) => {
    row.forEach((piece) => {
      if (piece) {
        const value = pieceValues[piece.type];

        total += piece.color === "b"
          ? value
          : -value;
      }
    });
  });

  return total;
}

function minimax(game, depth, alpha, beta, maximizingPlayer) {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game);
  }

  const moves = game.moves();

  if (maximizingPlayer) {
    let maxEval = -Infinity;

    for (let move of moves) {
      game.move(move);

      const evaluation = minimax(
        game,
        depth - 1,
        alpha,
        beta,
        false
      );

      game.undo();

      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);

      if (beta <= alpha) break;
    }

    return maxEval;
  } else {
    let minEval = Infinity;

    for (let move of moves) {
      game.move(move);

      const evaluation = minimax(
        game,
        depth - 1,
        alpha,
        beta,
        true
      );

      game.undo();

      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);

      if (beta <= alpha) break;
    }

    return minEval;
  }
}

function getBestMove(game, depth) {
  const moves = game.moves();

  let bestMove = null;
  let bestValue = -Infinity;

  for (let move of moves) {
    game.move(move);

    const value = minimax(
      game,
      depth - 1,
      -Infinity,
      Infinity,
      false
    );

    game.undo();

    if (
      value > bestValue ||
      Math.random() < 0.15
    ) {
      bestValue = value;
      bestMove = move;
    }
  }

  return bestMove;
}

export default function App() {
  const [game, setGame] = useState(new Chess());

  const [capturedWhite, setCapturedWhite] = useState([]);
  const [capturedBlack, setCapturedBlack] = useState([]);

  const [moveSquares, setMoveSquares] = useState({});

  function updateCaptured(move) {
    if (!move.captured) return;

    if (move.color === "w") {
      setCapturedBlack((prev) => [
        ...prev,
        move.captured,
      ]);
    } else {
      setCapturedWhite((prev) => [
        ...prev,
        move.captured,
      ]);
    }
  }

  function showMoves(square) {
    const moves = game.moves({
      square,
      verbose: true,
    });

    if (moves.length === 0) {
      setMoveSquares({});
      return;
    }

    const squares = {};

    moves.forEach((move) => {
      squares[move.to] = {
        background:
          "radial-gradient(circle, rgba(0,255,120,0.7) 25%, transparent 26%)",
        borderRadius: "50%",
      };
    });

    squares[square] = {
      background: "rgba(0,255,120,0.25)",
    };

    setMoveSquares(squares);
  }

  function makeAIMove(updatedGame) {
    if (updatedGame.isGameOver()) return;

    const bestMove = getBestMove(updatedGame, 2);

    if (!bestMove) return;

    const move = updatedGame.move(bestMove);

    updateCaptured(move);

    setGame(new Chess(updatedGame.fen()));
  }

  function makeMove(move) {
    const gameCopy = new Chess(game.fen());

    const result = gameCopy.move(move);

    if (result === null) {
      return false;
    }

    updateCaptured(result);

    setGame(gameCopy);

    setMoveSquares({});

    setTimeout(() => {
      makeAIMove(gameCopy);
    }, 350);

    return true;
  }

  function onDrop(sourceSquare, targetSquare) {
    return makeMove({
      from: sourceSquare,
      to: targetSquare,
      promotion: "q",
    });
  }

  const blackPieces = {
    p: "♟",
    r: "♜",
    n: "♞",
    b: "♝",
    q: "♛",
  };

  const whitePieces = {
    p: "♙",
    r: "♖",
    n: "♘",
    b: "♗",
    q: "♕",
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        background: "#111",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "30px",
        }}
      >
        {/* LEFT PANEL */}
        <div
          style={{
            width: "180px",
            color: "white",
            fontFamily: "monospace",
          }}
        >
          <h2
            style={{
              color: "#00ff99",
              marginBottom: "20px",
            }}
          >
            Captured
          </h2>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              fontSize: "40px",
            }}
          >
            {capturedBlack.map((p, i) => (
              <span key={i}>
                {blackPieces[p]}
              </span>
            ))}
          </div>
        </div>

        {/* BOARD */}
        <div
          style={{
            borderRadius: "20px",
            overflow: "hidden",
            boxShadow:
              "0 0 50px rgba(0,0,0,0.4)",
          }}
        >
          <Chessboard
            id="ProfessionalChess"
            position={game.fen()}
            onPieceDrop={onDrop}
            onSquareClick={showMoves}
            customSquareStyles={moveSquares}
            boardWidth={820}
            arePiecesDraggable={true}
            animationDuration={200}
          />
        </div>

        {/* RIGHT PANEL */}
        <div
          style={{
            width: "180px",
            color: "white",
            fontFamily: "monospace",
          }}
        >
          <h2
            style={{
              color: "#00ff99",
              marginBottom: "20px",
            }}
          >
            Captured
          </h2>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              fontSize: "40px",
            }}
          >
            {capturedWhite.map((p, i) => (
              <span key={i}>
                {whitePieces[p]}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}