import { enqueue, commit, accountOf, grant, syncAccount, io, has, users } from '../server.js';

const ICON = id => `/assets/ui/achievements/${id}.png`;

const coins = amount => ({ category: 'coins', amount });
const punium = amount => ({ category: 'punium', amount });
const hat = id => ({ category: 'hats', id });
const glasses = id => ({ category: 'glasses', id });

const ACHIEVEMENTS = [
  {
    id: 'welcome',
    name: 'Добро пожаловать!',
    description: 'Присоединись к игре.',
    details: 'Просто начни раунд.',
    condition: 'Присоединиться к 1 игре',
    icon: ICON('welcome'),
    goal: 1,
    rewards: [coins(20)]
  },
  {
    id: 'sleepy',
    name: 'Соня',
    description: 'Засни.',
    details: 'Будь усыплён хотя бы один раз.',
    condition: 'Заснуть 1 раз',
    icon: ICON('sleepy'),
    goal: 1,
    rewards: [coins(90)]
  },
  {
    id: 'household-helper',
    name: 'Помощник по хозяйству',
    description: 'Сделай 10 заданий.',
    details: 'Прогресс сохраняется между раундами.',
    condition: 'Выполнить 10 заданий',
    icon: ICON('household-helper'),
    goal: 10,
    rewards: [coins(200)]
  },
  {
    id: 'dacha-titan',
    name: 'Дачный титан',
    description: 'Сделай 50 заданий.',
    details: 'Прогресс сохраняется между раундами.',
    condition: 'Выполнить 50 заданий',
    icon: ICON('dacha-titan'),
    goal: 50,
    rewards: [coins(2000), punium(4)]
  },
  {
    id: 'sweet-dreams',
    name: 'Сладких вам снов!',
    description: 'Усыпи игрока.',
    details: 'Усыпите любого игрока любой способностью.',
    condition: 'Усыпить 1 игрока',
    icon: ICON('sweet-dreams'),
    goal: 1,
    rewards: [coins(490)]
  },
  {
    id: 'proceed',
    name: 'Proceed.',
    description: 'Усыпи 10 игроков.',
    details: 'Прогресс сохраняется между раундами.',
    condition: 'Усыпить 10 игроков',
    icon: ICON('proceed'),
    goal: 10,
    rewards: [coins(1600), punium(2)]
  },
  {
    id: 'mint-maniac',
    name: 'Мятный Маньяк',
    description: 'Усыпи 50 игроков за всё время.',
    details: 'Прогресс сохраняется между раундами.',
    condition: 'Усыпить 50 игроков',
    icon: ICON('mint-maniac'),
    goal: 50,
    rewards: [
      coins(7900),
      punium(20),
      glasses('jason_mask')
    ]
  },
  {
    id: 'we-got-em',
    name: "We Got 'Em!",
    description: 'Выиграй, не выгоняя Мирных и Нейтралов голосованием.',
    details: 'Победи за Мирных, если ни один Мирный или Нейтрал не был изгнан голосованием.',
    condition: 'Победа за Мирных без голосования Мирных и Нейтралов',
    icon: ICON('we-got-em'),
    goal: 1,
    rewards: [coins(1600), punium(6)]
  },
  {
    id: 'tasty-crime',
    name: 'Вкусное преступление',
    description: 'Усыпь 20 игроков чаем за Повара.',
    details: 'Усыпление должно происходить именно от чая.',
    condition: 'Усыпить 20 игроков чаем',
    icon: ICON('tasty-crime'),
    goal: 20,
    rewards: [coins(890)]
  },
  {
    id: 'go-boom',
    name: 'go BOOM!',
    description: 'Выиграй за Сапёра, взорвав всех игроков.',
    details: 'Мины должны усыпить всех остальных живых игроков.',
    condition: 'Победа Сапёра через полный взрыв',
    icon: ICON('go-boom'),
    goal: 1,
    rewards: [coins(700)]
  },
  {
    id: 'null-pointer',
    name: 'NullPointerException',
    description: 'Прерви 10 собраний за Глитча.',
    details: 'Прогресс сохраняется между раундами.',
    condition: 'TERMINATE 10 раз',
    icon: ICON('null-pointer'),
    goal: 10,
    rewards: [coins(2400), punium(4)]
  },
  {
    id: 'duel',
    name: 'Поединок',
    description: 'Застрели Мятного за Полицейского.',
    details: 'Выстрел Пушки должен усыпить Мятного.',
    condition: 'Застрелить 1 Мятного',
    icon: ICON('duel'),
    goal: 1,
    rewards: [coins(200), hat('brown_hat')]
  },
  {
    id: 'court',
    name: 'Встать, суд идёт!',
    description: 'Изгони игрока Приговором Судьи.',
    details: 'Используй OVERRULE хотя бы один раз.',
    condition: 'Изгнать 1 игрока Судьёй',
    icon: ICON('court'),
    goal: 1,
    rewards: [coins(190)]
  },
  {
    id: 'mint-lawyer',
    name: 'Адвокат Мяты',
    description: 'Защити Мятного на голосовании.',
    details: 'Используй DEFEND на Мятном игроке.',
    condition: 'Защитить 1 Мятного',
    icon: ICON('mint-lawyer'),
    goal: 1,
    rewards: [coins(400)]
  },
  {
    id: 'contract-closed',
    name: 'Контракт закрыт!',
    description: 'Выиграй за Хедхантера.',
    details: 'Заверши оба контракта и победи.',
    condition: 'Победа за Хедхантера',
    icon: ICON('contract-closed'),
    goal: 1,
    rewards: [coins(340)]
  },
  {
    id: 'chaos',
    name: 'ХАОС ХАОС ХАОС!',
    description: 'Выиграй за Шута.',
    details: 'Будь изгнан и победи.',
    condition: 'Победа за Шута',
    icon: ICON('chaos'),
    goal: 1,
    rewards: [coins(600)]
  },
  {
    id: 'legend',
    name: 'Я — легенда!',
    description: 'Выиграй за Мятного Пуника, оставшись последним.',
    details: 'Останься единственным бодрствующим игроком.',
    condition: 'Соло-победа Мятного Пуника',
    icon: ICON('legend'),
    goal: 1,
    rewards: [coins(1100), punium(2)]
  },
  {
    id: 'sniper',
    name: 'ЛЯ ТЫ СНАЙПЕР, А?',
    description: 'Угадай роль Мирного на голосовании.',
    details: 'Играй за Мирного и правильно угадай роль другого Мирного.',
    condition: 'Верный выстрел по Мирному',
    icon: ICON('sniper'),
    goal: 1,
    rewards: [coins(750), punium(2)]
  },
  {
    id: 'penetration',
    name: 'Есть пробитие!',
    description: 'Угадай роль Мятного.',
    details: 'Правильно угадай роль любого Мятного.',
    condition: 'Верный выстрел по Мятному',
    icon: ICON('penetration'),
    goal: 1,
    rewards: [coins(200)]
  },
  {
    id: 'breaking-news',
    name: 'Срочные новости!',
    description: 'Опубликуй первый репортаж за Журналиста.',
    details: 'Используй публикацию репортажа.',
    condition: 'Опубликовать 1 репортаж',
    icon: ICON('breaking-news'),
    goal: 1,
    rewards: [coins(380)]
  },
  {
    id: 'absolute-reaction',
    name: 'Абсолютная реакция!',
    description: 'Успешно защитись Alert Ветерана.',
    details: 'Ветеран должен усыпить атакующего через Alert.',
    condition: 'Успешный Alert',
    icon: ICON('absolute-reaction'),
    goal: 1,
    rewards: [coins(500), punium(1)]
  },
  {
    id: 'dura-lex',
    name: 'Dura Lex Sed Lex',
    description: 'Изгони Мятного Судьёй и победи за Мирных.',
    details: 'Судья должен изгнать Мятного, а Мирные — победить.',
    condition: 'Судья изгнал Мятного + победа Мирных',
    icon: ICON('dura-lex'),
    goal: 1,
    rewards: [coins(510), punium(3)]
  },
  {
    id: 'wake-up',
    name: 'Вставай, вставай, штанишки одевай!',
    description: 'Разбуди игрока за Будильника.',
    details: 'Используй способность Будильника.',
    condition: 'Разбудить 1 игрока',
    icon: ICON('wake-up'),
    goal: 1,
    rewards: [coins(640), punium(3)]
  },
  {
    id: 'objection',
    name: 'Objection!',
    description: 'Впервые используй защиту Адвоката.',
    details: 'Используй DEFEND.',
    condition: 'Использовать защиту 1 раз',
    icon: ICON('objection'),
    goal: 1,
    rewards: [coins(200), punium(2)]
  },
  /*{
    id: 'lucky',
    name: 'Везунчик',
    description: 'Выживи благодаря Свапперу.',
    details: 'Сваппер должен поменять твой голос и спасти тебя от изгнания.',
    condition: 'Быть спасённым Сваппером',
    icon: ICON('lucky'),
    goal: 1,
    rewards: [coins(777), punium(3)]
  },*/
  {
    id: 'license',
    name: 'Лицензия на усыпление',
    description: 'Угадай роль за Шпиона или Разведчика.',
    details: 'Правильно угадай роль, играя за Шпиона или Разведчика.',
    condition: 'Верный выстрел за Шпиона или Разведчика',
    icon: ICON('license'),
    goal: 1,
    rewards: [coins(600), punium(2)]
  }
];

const byId = new Map(ACHIEVEMENTS.map(item => [item.id, item]));

function ensureAccount(account) {
  account.achievements ??= {};

  for (const achievement of ACHIEVEMENTS) {
    account.achievements[achievement.id] ??= {
      progress: 0,
      unlockedAt: null
    };
  }
}

function describeRewards(rewards) {
  const parts = [];

  for (const reward of rewards ?? []) {
    if (reward.category === 'coins') parts.push(`${reward.amount} коинов`);
    if (reward.category === 'punium') parts.push(`${reward.amount} пуниума`);
    if (reward.category === 'hats') parts.push(`шляпка: ${reward.id}`);
  }

  return parts.join(', ');
}

function publicAchievement(achievement, state, unlockedPercent = 0) {
  return {
    id: achievement.id,
    name: achievement.name,
    description: achievement.description,
    details: achievement.details,
    condition: achievement.condition,
    icon: achievement.icon,
    rewards: achievement.rewards,
    rewardText: describeRewards(achievement.rewards),
    goal: achievement.goal,
    progress: state.progress,
    unlocked: Boolean(state.unlockedAt),
    unlockedAt: state.unlockedAt,
    percent: unlockedPercent
  };
}

function unlockedPopup(achievement) {
  return {
    id: achievement.id,
    name: achievement.name,
    description: achievement.description,
    icon: achievement.icon,
    rewards: achievement.rewards,
    rewardText: describeRewards(achievement.rewards)
  };
}

export const achievements = {
  definitions: byId,

  get(id) {
    return byId.get(id) ?? null;
  },

  all() {
    return [...byId.values()];
  },

  snapshot(account, allAccounts = []) {
    ensureAccount(account);

    const total = Math.max(1, allAccounts.length);

    return ACHIEVEMENTS.map(achievement => {
      const state = account.achievements[achievement.id];
      const unlockedCount = allAccounts.filter(
        other => Boolean(other.achievements?.[achievement.id]?.unlockedAt)
      ).length;

      return publicAchievement(
        achievement,
        state,
        Math.round(unlockedCount / total * 100)
      );
    });
  },

  async increment(username, id, amount = 1) {
    if (!Number.isInteger(amount) || amount <= 0) return null;

    const achievement = byId.get(id);
    if (!achievement) return null;

    return this._apply(username, achievement, amount);
  },

  async unlock(username, id) {
    const achievement = byId.get(id);
    if (!achievement) return null;

    return this._apply(username, achievement, achievement.goal, true);
  },

  async _apply(username, achievement, amount, forceUnlock = false) {
    let result = null;

    await enqueue(() => commit(
      database => {
        const account = accountOf(database, username);
        ensureAccount(account);

        const state = account.achievements[achievement.id];

        if (state.unlockedAt) return;

        state.progress += forceUnlock
          ? achievement.goal
          : amount;

        if (state.progress < achievement.goal) return;

        state.progress = achievement.goal;
        state.unlockedAt = Date.now();

        const rewards = [];

        for (const reward of achievement.rewards ?? []) {
          rewards.push(grant(account, {
            ...reward,
            username
          }));
        }

        result = {
          ...unlockedPopup(achievement),
          rewards
        };
      },
      () => {
        syncAccount(username);
        achievements._emitPopup(username, result);
        achievements._emitList(username);
      }
    ));

    return result;
  },

  _emitPopup(username, achievement) {
    if (!achievement || !io) return;

    for (const socket of io.sockets.sockets.values()) {
      if (socket.data.username !== username) continue;

      socket.emit('achievement_unlocked', achievement);
    }
  },

  _emitList(username) {
    if (!io || !has(users, username)) return;

    const list = achievements.snapshot(
      users[username],
      Object.values(users)
    );

    for (const socket of io.sockets.sockets.values()) {
      if (socket.data.username !== username) continue;

      socket.emit('achievements_update', list);
    }
  }
};