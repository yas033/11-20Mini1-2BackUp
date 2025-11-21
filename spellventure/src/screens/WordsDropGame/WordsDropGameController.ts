import { WordsDropGameModel } from "./WordsDropGameModel";
import { WordsDropGameView } from "./WordsDropGameView";
import type { ScreenSwitcher } from "../../types";

const POINTS_PER_HEART = 10;

export class WordsDropGameController {
  model: WordsDropGameModel;
  view: WordsDropGameView;
  private app: ScreenSwitcher;

  private bonusHearts = 0;

  private tickTimer?: number;
  private fallTimer?: number;
  private speedBoostTimer?: number;

  private dropInterval = 2000;

  constructor(container: string | HTMLDivElement, app: ScreenSwitcher) {
    this.app = app;
    this.model = new WordsDropGameModel(90);
    this.view = new WordsDropGameView(container, this.model);

    this.bindKeys();

    // Start intro flow
    this.startBeforePlay();
  }

  private sleep(ms: number) {
    return new Promise<void>((resolve) => setTimeout(resolve, ms));
  }

  // ===========================
  // Before gameplay → countdown then start
  // ===========================
  private async startBeforePlay() {
    this.model.running = false;

    await this.countdown321();
    this.startGame();
  }

  // ===========================
  // Countdown like Bubble Game
  // ===========================
  private async countdown321() {
    for (const n of ["3", "2", "1"]) {
      this.view.showOverlay(n, true);
      new Audio("/sounds/beep.ogg").play().catch(() => {});
      await this.sleep(900);
    }

    this.view.showOverlay("", false);
  }

  // ===========================
  // Start gameplay
  // ===========================
  private startGame() {
    this.model.running = true;
    this.model.timeLeft = 90;
    this.model.score = 0;
    this.model.hearts = 0;
    this.bonusHearts = 0;

    // spawn first block
    const spawned = this.model.spawn();
    if (spawned) this.view.renderPreview(spawned);

    this.startTimers();
  }

  // ===========================
  // Timers (time + falling blocks)
  // ===========================
  private startTimers() {
    // Countdown timer
    this.tickTimer = window.setInterval(() => {
      if (!this.model.running) return;

      this.model.timeLeft--;
      this.view.updateHUD(this.model.score, this.model.hearts, this.model.timeLeft);

      if (this.model.timeLeft <= 0) this.end("Time Up");
    }, 1000);

    // Falling blocks
    this.fallTimer = window.setInterval(() => {
      if (!this.model.running) return;
      this.drop();
    }, this.dropInterval);

    // Speed increase every 5s
    this.speedBoostTimer = window.setInterval(() => {
      if (!this.model.running) return;
      this.dropInterval *= 0.9;   // faster gradually

      clearInterval(this.fallTimer);
      this.fallTimer = window.setInterval(() => {
        if (!this.model.running) return;
        this.drop();
      }, this.dropInterval);

    }, 5000);
  }

  // ===========================
  // Hard drop (player action or auto-fall step)
  // ===========================
  private drop() {
    const res = this.model.hardDrop();
    if (res.overflow) return this.end("Stack Overflow");

    this.view.renderGrid(this.model.grid);

    // === scoring ===
    if (res.cleared > 0) {
      this.model.score += res.cleared;

      if (this.model.score % POINTS_PER_HEART === 0) {
        this.model.hearts++;
        this.bonusHearts++;
      }

      new Audio("/sounds/correct.ogg").play().catch(() => {});
    }

    this.view.updateHUD(this.model.score, this.model.hearts, this.model.timeLeft);

    const spawned = this.model.spawn();
    if (!spawned) return this.end("Stack Overflow");

    this.view.renderPreview(spawned);
  }

  // ===========================
  // Keyboard (unchanged)
  // ===========================
  private bindKeys() {
    window.addEventListener("keydown", (e) => {
      if (!this.model.running) return;

      switch (e.key) {
        case "ArrowLeft":
        case "a":
          this.model.move(-1);
          if (this.model.current) this.view.renderPreview(this.model.current);
          break;

        case "ArrowRight":
        case "d":
          this.model.move(1);
          if (this.model.current) this.view.renderPreview(this.model.current);
          break;

        case " ":
        case "ArrowDown":
          e.preventDefault();
          this.drop();
          break;
      }
    });
  }

  // ===========================
  // END → Send result to menu
  // ===========================
  private end(reason: string) {
    this.model.running = false;
    clearInterval(this.tickTimer);
    clearInterval(this.fallTimer);
    clearInterval(this.speedBoostTimer);

    this.app.switchToScreen(
      {
        type: "mini_result",
        score: this.model.score,
        hearts: this.model.hearts,
        bonusHearts: this.bonusHearts,
        from: "drop",
      },
      true
    );
  }
}

