/* SmartEdu - Global State Management (Simulated Backend & User Context) */

const DEFAULT_STATE = {
  user: {
    name: "Milton Borsato",
    username: "milton_edtech",
    email: "milton@utn.edu.ar",
    avatar: "MB",
    age: 21,
    role: "Estudiante Universitario",
    academicLevel: "Universitario",
    plan: "Freemium", // Freemium, Pro, Pro+
    elo: 1240,
    rankTitle: "Especialista Plata II",
    xp: 3850,
    nextLevelXp: 5000,
    level: 14,
    streakDays: 7,
    coins: 450,
    powerups: {
      fiftyFifty: 3,
      aiHint: 2,
      skip: 1,
      extraTime: 4,
      streakFreeze: 1
    }
  },
  missions: [
    { id: 1, title: "Procesar 1 apunte con IA", xp: 150, coins: 30, completed: true },
    { id: 2, title: "Ganar 1 partida 1vs1 de Trivia", xp: 200, coins: 50, completed: false },
    { id: 3, title: "Completar 1 nodo del Roadmap", xp: 100, coins: 20, completed: false }
  ],
  roadmaps: {
    matematica: {
      id: "matematica",
      title: "Matemática Superior",
      subtitle: "Integrales & Derivadas",
      progress: 65,
      nodes: [
        { id: "n1", title: "Límites Continuos", status: "completed", xp: 100 },
        { id: "n2", title: "Derivadas Parciales", status: "completed", xp: 150 },
        { id: "n3", title: "Integrales Indefinidas", status: "active", xp: 200 },
        { id: "n4", title: "Sustitución Trigonométrica", status: "locked", xp: 250 },
        { id: "n5", title: "Ecuaciones Diferenciales", status: "locked", xp: 300 }
      ]
    },
    fisica: {
      id: "fisica",
      title: "Física II",
      subtitle: "Electromagnetismo & Ondas",
      progress: 40,
      nodes: [
        { id: "f1", title: "Ley de Coulomb", status: "completed", xp: 100 },
        { id: "f2", title: "Campo Eléctrico", status: "active", xp: 150 },
        { id: "f3", title: "Potencial Eléctrico", status: "locked", xp: 200 }
      ]
    },
    algebra: {
      id: "algebra",
      title: "Álgebra Lineal",
      subtitle: "Espacios Vectoriales & Matrices",
      progress: 85,
      nodes: [
        { id: "a1", title: "Sistemas Lineales", status: "completed", xp: 100 },
        { id: "a2", title: "Determinantes", status: "completed", xp: 120 },
        { id: "a3", title: "Transformaciones Lineales", status: "active", xp: 180 }
      ]
    },
    quimica: {
      id: "quimica",
      title: "Química General",
      subtitle: "Cinética & Equilibrio",
      progress: 25,
      nodes: [
        { id: "q1", title: "Estequiometría", status: "completed", xp: 100 },
        { id: "q2", title: "Termodinámica Química", status: "active", xp: 150 }
      ]
    }
  },
  trivias: [
    { id: "t101", opponent: "José Dayer", opponentElo: 1210, subject: "Matemática", status: "Tu Turno", round: "2/5" },
    { id: "t102", opponent: "Francisca Gramaglia", opponentElo: 1280, subject: "Biología", status: "Esperando Rival", round: "4/5" }
  ],
  analytics: {
    overallKnowledge: 78,
    weakTopics: [
      { topic: "Integrales por Sustitución", accuracy: "42%", status: "Crítico" },
      { topic: "Series de Fourier", accuracy: "55%", status: "Atención" }
    ],
    strongTopics: [
      { topic: "Derivadas Simples", accuracy: "94%", status: "Dominado" },
      { topic: "Álgebra Vectorial", accuracy: "88%", status: "Dominado" }
    ]
  }
};

class SmartEduState {
  constructor() {
    const saved = localStorage.getItem("smartedu_state");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.data = {
          ...DEFAULT_STATE,
          ...parsed,
          user: { ...DEFAULT_STATE.user, ...(parsed.user || {}) },
          roadmaps: { ...DEFAULT_STATE.roadmaps, ...(parsed.roadmaps || {}) }
        };
      } catch (e) {
        this.data = DEFAULT_STATE;
      }
    } else {
      this.data = DEFAULT_STATE;
      this.save();
    }
  }

  save() {
    localStorage.setItem("smartedu_state", JSON.stringify(this.data));
    this.notify();
  }

  reset() {
    this.data = DEFAULT_STATE;
    this.save();
  }

  addXp(amount) {
    this.data.user.xp += amount;
    if (this.data.user.xp >= this.data.user.nextLevelXp) {
      this.data.user.level += 1;
      this.data.user.nextLevelXp = Math.round(this.data.user.nextLevelXp * 1.5);
      window.SmartEduUI?.showToast(`🎉 ¡Felicidades! Subiste al Nivel ${this.data.user.level}`);
    }
    this.save();
  }

  addCoins(amount) {
    this.data.user.coins += amount;
    this.save();
  }

  updateElo(delta) {
    this.data.user.elo += delta;
    this.save();
  }

  usePowerup(type) {
    if (this.data.user.powerups[type] > 0) {
      this.data.user.powerups[type] -= 1;
      this.save();
      return true;
    }
    return false;
  }

  notify() {
    window.dispatchEvent(new CustomEvent("smarteduStateChange", { detail: this.data }));
  }
}

window.SmartState = new SmartEduState();
