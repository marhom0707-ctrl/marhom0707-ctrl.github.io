import fs from 'node:fs';
import { test, expect, ouvrir, voir, cours } from './base.mjs';

const quizDuCours = (id) => {
  const f = new URL(`../../src/quiz/${id}.json`, import.meta.url);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).quiz : [];
};

test('chaque quiz du dossier src/quiz est inséré après sa section', async ({ page }) => {
  for (const c of cours) {
    const quiz = quizDuCours(c.id);
    if (!quiz.length) continue;
    await ouvrir(page, c.id);
    for (const q of quiz) {
      const zone = page.locator(`#quiz-${q.id}`);
      await expect(zone, `${q.id} absent de la page`).toHaveCount(1);
      const apres = await page.evaluate(([zone, apres]) => document.getElementById(zone)?.previousElementSibling?.id === apres, [`quiz-${q.id}`, q.apres]);
      expect(apres, `${q.id} doit suivre ${q.apres}`).toBe(true);
    }
  }
});

test('jouer un quiz : retour sur la réponse, score, mémoire, tableau de bord', async ({ page }) => {
  const q = quizDuCours('moto')[0];
  await ouvrir(page, 'moto');
  const zone = `#quiz-${q.id}`;
  await voir(page, zone);
  await page.locator(zone).scrollIntoViewIfNeeded();
  await page.click(zone + ' .qz-go');
  for (const [i, k] of q.questions.entries()) {
    const juste = i !== 0;                                  /* la première question est ratée exprès */
    await page.click(`${zone} .qz-c[data-k="${juste ? k.bonne : (k.bonne + 1) % 4}"]`);
    await expect(page.locator(zone + ' .qz-fb')).not.toBeEmpty();
    await page.click(zone + ' .qz-suite');
  }
  await expect(page.locator(zone + ' .qz-score')).toContainText(`${q.questions.length - 1} sur ${q.questions.length}`);
  const memo = await page.evaluate((id) => JSON.parse(localStorage.getItem('mes-cours-quiz'))[id], q.id);
  expect(memo).toMatchObject({ best: q.questions.length - 1, total: q.questions.length, essais: 1 });
  await ouvrir(page);
  await expect(page.locator('.hm-card[data-k="moto"] .db-prog')).toContainText('Quiz réussis');
});

test('les choix du quiz ne sortent pas dans la recherche', async ({ page }) => {
  await ouvrir(page);
  await page.fill('#hm-q', 'Une seule bonne réponse par question');
  await expect(page.locator('#hm-res')).toContainText('Rien trouvé');
});
