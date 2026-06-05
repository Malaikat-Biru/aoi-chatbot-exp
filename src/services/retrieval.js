import items from "../data/items.json" with { type: "json" };

class RetrievalService {
  constructor() {
    this.items = items;
  }

  getAllData() {
    return this.items;
  }

  findByName(itemName) {
    return this.items.find(
      (item) => item.itemName.toLowerCase() === itemName.toLowerCase(),
    );
  }

  findByStat(statName) {
    return this.items.filter((item) =>
      item.stat.some(
        (stat) => stat.statName.toLowerCase() === statName.toLowerCase(),
      ),
    );
  }

  findRelevantItems(question) {
    const lowerQuestion = question.toLowerCase();

    return this.items.filter((item) => {
      const matchName = lowerQuestion.includes(item.itemName.toLowerCase());
      const matchStat = item.stat.some((stat) =>
        lowerQuestion.includes(stat.statName.toLowerCase()),
      );

      return matchName || matchStat;
    });
  }
}

export default new RetrievalService();
