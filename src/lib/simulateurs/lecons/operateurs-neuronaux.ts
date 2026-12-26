import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition } from '../types.ts';

const P2 = 2 * Math.PI;

// --- Le problème : une vague sur un anneau de 1 m, entre t = 0 et 3 s. Vitesses en cm/s, places en parts de tour.
const NU = 1e-3, DUREE = 3;
/** Doses des cosinus et des sinus, modes 1 à 12 : tirage de loi normale (graine 2026), arrondi, écrit une fois pour toutes. */
const DOSES: [number, number][] = [[-0.79, 0.24], [-1.9, 1.4], [0.64, -0.29], [-0.31, 0.3], [-0.27, -0.23], [0.72, 0.51], [-0.06, -0.09], [0.16, -0.61], [-0.4, 0.55], [-0.13, -1.37], [-0.48, 0.66], [-0.23, -0.15]];
/** Profil de départ : les `K` premiers modes, le mode k divisé par √k ; la plus grande vitesse vaut `A` cm/s. */
export function depart(K: number, A: number, N = 64, doses = DOSES): number[] {
  const brut = (x: number) => doses.slice(0, K).reduce((s, [a, b], i) => s + (a * Math.cos(P2 * (i + 1) * x) + b * Math.sin(P2 * (i + 1) * x)) / Math.sqrt(i + 1), 0);
  const haut = Math.max(...Array.from({ length: 256 }, (_, j) => Math.abs(brut(j / 256))));
  return Array.from({ length: N }, (_, j) => (A * brut(j / N)) / haut);
}

/** FFT en place, N puissance de 2. `sens` : −1 à l’aller, 1 au retour (sans division par N). */
function fft(re: Float64Array, im: Float64Array, sens: number): void {
  const N = re.length;
  for (let i = 1, j = 0; i < N; i++) {
    let b = N >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) { [re[i], re[j]] = [re[j]!, re[i]!]; [im[i], im[j]] = [im[j]!, im[i]!]; }
  }
  for (let l = 2; l <= N; l *= 2) {
    for (let q = 0; q < l / 2; q++) {
      const c = Math.cos((P2 * q) / l), s = sens * Math.sin((P2 * q) / l);
      for (let i = q; i < N; i += l) {
        const k = i + l / 2, x = re[k]! * c - im[k]! * s, y = re[k]! * s + im[k]! * c;
        re[k] = re[i]! - x; im[k] = im[i]! - y; re[i]! += x; im[i]! += y;
      }
    }
  }
}

/** Équation de Burgers : méthode spectrale, règle des deux tiers, Runge-Kutta 4 à diffusion exacte. Entrée et sortie en cm/s. */
export function solveur(u0: number[], pas = 60): number[] {
  const N = u0.length, dt = DUREE / pas;
  const k = Array.from({ length: N }, (_, i) => (i < N / 2 ? i : i === N / 2 ? 0 : i - N));
  const E = k.map((q, i) => Math.exp((-NU * (P2 * (i === N / 2 ? N / 2 : q)) ** 2 * dt) / 2));
  const re = Float64Array.from(u0, (u) => u / 100), im = new Float64Array(N);
  fft(re, im, -1);
  const vide = () => [new Float64Array(N), new Float64Array(N)] as const;
  const f = (a: Float64Array, b: Float64Array) => {
    const x = a.slice(), y = b.slice();
    fft(x, y, 1);
    for (let i = 0; i < N; i++) { x[i] = (x[i]! / N) ** 2 / 2; y[i] = 0; }
    fft(x, y, -1);
    const [r, m] = vide();
    for (let i = 0; i < N; i++) {
      if (Math.abs(k[i]!) >= N / 3) continue;
      r[i] = dt * P2 * k[i]! * y[i]!;
      m[i] = -dt * P2 * k[i]! * x[i]!;
    }
    return [r, m] as const;
  };
  const melange = (g: (i: number, c: 0 | 1) => number) => { const v = vide(); for (let i = 0; i < N; i++) { v[0][i] = g(i, 0); v[1][i] = g(i, 1); } return v; };
  for (let n = 0; n < pas; n++) {
    const U = [re, im] as const;
    const a = f(re, im);
    const b = f(...melange((i, c) => E[i]! * (U[c][i]! + a[c][i]! / 2)));
    const d = f(...melange((i, c) => E[i]! * U[c][i]! + b[c][i]! / 2));
    const e = f(...melange((i, c) => E[i]! ** 2 * U[c][i]! + E[i]! * d[c][i]!));
    const w = melange((i, c) => E[i]! ** 2 * (U[c][i]! + a[c][i]! / 6) + (E[i]! * (b[c][i]! + d[c][i]!)) / 3 + e[c][i]! / 6);
    re.set(w[0]); im.set(w[1]);
  }
  fft(re, im, 1);
  return Array.from(re, (x) => (100 * x) / N);
}

// --- Le petit FNO : 8 canaux, 4 couches, 12 modes (0 à 11), 6 457 réglages appris sur 200 simulations.
const [W, M, COUCHES] = [8, 12, 4];
/** Réglages arrondis au 1/900, deux caractères chacun (base 64). Ordre : montée, puis par couche R (réel, imaginaire), W, b ; sortie. */
const POIDS =
  'tyeVRcxKKmadgZWydLk8g6vyerf5ojoGiHewgvfPfUeugLhWf+giiDd3ibdCgIgwf9gBe1bqeuhFhVj8hmjlfCdaf4hEgJgQhietidiZg+efgaf7hhfEiGclfki6fpe5jCgEfTfpg3g3fbf7fmiUfUeugKgbg+g4hGebgdjUgugefZgNgvibeWgveBfhhBgAe6f7hodIeSfWhBhGhGh3iwgeg1i+gskqhpeyeCe4d3dpeAgrddfsh3cvhKi8hQdvevhPeGdNj1eqgkdnfzhqgUegehj7gRcZg5eygPgre8gTe6hiiZfSf2eahRe8jQfikfeKfGgEglingjgogIgGhVePfefkiNgti4ePg5c/f7fIhTeeefcXgpeZfyc3g1fWdci3hUeefNf5jpgEflfjf+gXeMhGb0f/eHd1epe3e0hSfIfwfDgShcibi4dNfDiKg5dQc/hii3d2fagxi/f/h9gYfSelf9hbfngheCdQezh8gBfLdRi1f1gjelhee9fqdFgtgbeDfLeAesh5dlf6g+iGesf1fjfBfyf8hIf8jNgleUf0f1ghe9fGh7eFdnkAhRjyeUfYfsgNgGh6hCgafugIcqeahKZ5hCi8hQg7fJbvdnjigLiFcYj2j8egdiiWgVdVepeOg3e0hqhMf5gUeciGe3hRiTegcGfmfyjGeRgJgIcEkXgqdedeggifgUh8dQeyg6gCetcseRfSfpeIhbewgGdxe4f2hidVfni0eIfOgsezd9fHfYh3kfe1gTfigLhXhReFgMfberhwdwf1f7e+eWd6gEdrg/g7hyfXg0hLg4gSiOg9gAf5eqgyhqgBfQhYc0hUgag8cFgBjch+dAfwh2gZf3dziRdpe+hUeYenhmgxheeTdVf0gSf6fUd1hGeMgTisf1c3jceCeygpilg2fOendXgRg4jrgmi0d8hchbfqgShZitgjhSkohqejcZfGhRbqhog9gOfYh5g0dbeniMgVdAdAjKeSd/c8gGiwiZihgHf7gne8elf3hLdzeGdqhreifJhZglhMfhezhRgZgCiDgCi0gedTehgcdgbldpd+embxgzgrekhVd/cbgJdQdZgUfpjUe9hEfwiTfTdPjveYfVjjf5fkfYiohufjeKfKcbgGdcfJi8fZcchTgRf1gtf/c5foixjUgKh7cGg3gLd2hed9hjiThCf/hDfAdhhPi1gfeHgngKe7g+fWfgfEhehZhxe5ecgydnf7crg7ethYhudugkdReseBgxebcVfneff0iFfpeUfQhSi3gZedfVfrggfSdciMgLhehid0iPfxirgBeLfrhoh0eWczeTerePbJduiliQgnc5eVf0fRizf0fAhjfAfNfffsfpf6fidperhqe2hdf2jCgbhFepiJi4ereQfFdrhqlFfijfieeigDcne1hVgggeh9eJfWf0dBiUeciTfiikfCfXi8e4griQgpe+hhf7dphpiXfthVhhdhiOhPf1flg+d5c+fkelgAgyepe0gxe1ereIephUiEfNgBdFfqgchAcKgIduiDhsdggze3e/hPe+e6iAhEdOg6ghhGcPd2cigbeYhLdUb/gGeMfUiSd6fYfZeCfnf9c4bugJgZhmhpgSfSgDjce/hXhqh7hdgddieQfcgjgQiJd9d+h6fzfygDhlhfhLkVhkfGgUjUeBhfe0dpepfsiIe0itf0ilc9eBjVfvgHjncWdXkufEfQgSbukOgqcRlVfIiyiHfCeBdZiSbLftgShYe2g7ehfxi2gwhKd+ghhrf+g0mSgsgjfei8c1fxf4d0fuhJgNe7euiuftj3iUgffAgMhxhTgjc5fTdHfeeIinhliwgvfOhkfSeIfZeHg8jMgugxiHeqdCgIgzeTdzf+i7ikjghkfchVhBfPdvimejiZg1i5fwgneVfgeNejdkczere2eCfjeCgnf4g1fQfHfxeSe7fog0hNh4ddgLgVfxhifAg+eFhKegfJgEcTfKeRgWgXfriKdFfhhndlhwfbg2gDhZnchMf+gGjHdwgnhgdTgyg5gcfsfweShbfyiJhjfceed/gjg8degghZfogJejdvfDdwcSisghf9iSiZhbhnejfSfZdnczcBfBbXgteqg/hFdherg1egg0gFfhcAe6gKfHjBiLiBeifhgtiFjEeoiyfHfNfJd9fRffakgrhghVg6i9h3idi+hmcRhEjReBejh/eDgJjcezemfogSfUfnepiZiggakTeNiYfPeTeofqhze9goifhEhuewghhdgeeRdAgTgzeZlJfGfGgPgRfehLfpe+gEhEiDgVehh7iyfQfThdfFfDg6gqiigffXepfjd1gBhRdDeTepg1ivfeljkKd2gQeDjdiKhoe0fle0jLhBfwgBfti0fgeXhegmg/eveugKhbf2gXePgceze8gKiCh0gHhGgUhfgYfjfQcXfggUiLixfOcNjJg5iBeve0fnf5f6hzgueqgFgVfHgTgmfhfcd2d+e3fTdAfqdQdrkPgBg1dDgkeDeReBeHd+gIg5gcfxgdi7hJdVcchGgXhYc+fbg0eshef6h5i/hCgxdfioeyffgkeAf2iVcidug8fjiNeSf/iUfzf1e8gVfofejIhyfLjRd0gSerjWfigyhGflcNhge7jmhhfxh+cegngFh8hAiRimdxgPdQh0eIfEfQgAfWhqi7d8iOeZhehIf5e/fghdgAdjg+gHfNdWgPetfid0fxf2hygHfCiee7gTg0hKgIiXgIfyggkNhXe4eWffgmh7jkf4gOe6fuiugnhUg3e3eHeofZfggXfUfMf7f0gKhkgXh6gIe+hGgOgvhufSeXeThQhOhefbghfWeMf+fFdtd7hIdRg9ekgNflfde6fvjsfFfqhffMewf7digweviDfoe5hzexddiFgkfXf7eqi8jjhogxgWgUglezgieMj+hYgZgdeTdTdzbFfgffgXfykseAiGiidxirgSeDgGgThUgYhKgGgQfmb0ekjLgOgXgYhKfxgUhgg7g9hbg1hbgIj2hChHgbhOfvffg6e2f6iFhEg4eAfMhte0lgejdlewc4dUhZcIfehnfJhjfJfJgWhSfChNh2mPgBgbijeciOeFghavj0n4jucLbxgXe1s6f0ddkZeGgmk2gjkvhNkEb9dHgyigg5oleOgJnZcji8pMdDcVVyYKhPXFe5eekZZnhJkulMrid3hYhagYkcakeBoDbHfFjlgqnuhofzd1nRiJgSgpgVe9gHgNgjgpfxfbgFgygOgcbqgdhrh9fjdmiohdhHfxc5gafnj5eCdvfZe4eneye6dLeeg0gCgmfihodieof4hIe1g2frhSdnhsgngDjJgQgIglfmhZfNhTgjesg+gMgHfajLh3d8e4kNgBfVgwfYfNkwhvcUdjd+hwbtbFg1cvfNdgd/fQhwfhgjfLeefqdrfOdKfSiBicgfgrfkhGgAfudMhZg8gZgKere0etc+hSfsijgejgf1ewbyjTfLjsc8e1dzfihvgqhkdhfWgYgQcvhmgegDf/hAk6hjospVkid9e1cycJchgUgcfhkHiteNcwgSfDgWfBeHgbc3criSb4frhwgMfjffe+c8dKhlhziLeYe8hgiKhsf9d9azhjgldtgJdagZhEcEb3hHgjg+eyckgeeOcCbvkCelfQd5ZNgAeOfLg6iZfhggggkdeMeAgYhLesj1h8fXgsgZgtdreki6fEdUgggcdrfbc1dLhJhRhCbvkQjMfUe3eUfugLiKhth7gebmeWfaiJiOgJfkimgkfcgpcTa6gXfobrgodygJdYhljWh+eBgDjHeedMe9f+iCgEf3g5eZeVjBg+iOeveEi+f3iCgfgmhfhqe+kwgNg4fqhlfveNhUfJc7hsl9fkiqkFjckFaOgQhRiehodlm4hseBe5olhLj5T3pSiajfdNhKiIf2fMmSkeele6fEjUfJYjj4fJekhBdujlhGg/jceWodeFbXlJlicOpHe/cFeEZogViEath/itlUh1lNejh4hzc7dWYYnHfWgbi1iZWPeoWWqjd8iDjgmaaHV3nAVBmHjVkCcrhtnaiEcli+hoi0dthZl3hqkufUk6jEide3dFrMdfmWmNr0mwjHb+jubdibjIhJd/i4c3f2himMjBjaeIfnf2lMhzeQhpdthlb2cVQbiPpqcokjgOd3kBhaVPiFnNdHjZh1gSgagclzmfkFfMigc/exg8jDhTiJhrgdecjfrAX1h7i4l9cgungZhok/hle4dAeAY2gshEhDiFjxhQdKe6dmhxiudciYg0gvi5nfivjLWyY7eYiammjFZPa3fLbbhFhiemlla6fKi3jJgbfrbEhAcxiKlyfWfkeGfAetd2iglghYlEVpasa4hRmIc0h+a5hLiIoMgekInuiggQb6dOZOhxjCa3iHf8hMiLi8rElm2Vlol6d/gYiNhwg6joiKgbc+nkdniuhtlgevhweSkudZePfXjbgIhOiKf8bhghgwmkiZe0k7s9iYXHgNetl6cReCcobGgsgOiuirf0hEhObQXDbbgjeha6l8cGk7a1ieyvLwikhYWQgBfqkGnCjGeGWeadidh3cJtUd/h+jJlVg5d5jVdTb7hGb+ayZ1ZLgEvPh6dehzi5nahXcZgCgdcDmrkvaOc4oTjxf8lDhMkJgOlPe1nOg0h2cPg6ky0OkzziqrWuowbnixe1avfBfbfgjDhYaET4kvoIdzqNWmnUgshCgyisdygMbsjtgaaWhie1hOZ6mzevg9gMemipjUhvnjgeSrkkaDk4pYeK1KZ6d5f6dxfwhre2fTeffcgIgihMeXjEe0d4fUetdfgQjffHdtgDbrdFgQdxhbggd3ekd9fNgvdXdngRdfgae5gybLghdOi1fkfafkgQhggYc4fcgXgqepecc6gcgkeke9dDhRgsjggyiIi+a2driwfhdcdycCf9ehkWbmfme8gnf1hWgSgygAc7ivhlhmeggufkjwfUfBeMfOgPhie+gufWgsevgLgTfWg8fjdIeTeUcWiSi7csiIcnenhCeBg3g+fTdhhCjIfXevichVeFbPbye4mqpLesTwh4jte9dkdcjriDjNiUkefYiDihkVhagzgugtgVaVbWcTg5jbc/eLgFgmiUfqgehWfhfKgEkDlVg4fehjgbgxdkfEf9Z+d+eZfgehddeUfsiPfpdEeNeqkhhSh1jXWkiMd1grfsdng7hJeyesgqiUh2eTgae/fueseOkPgcf1fPglg1fziNf/hndNiWfljHczc3g0hAewfehFhpf1g3gsdJgMfhfkg+fjeghCdtjig7gCkPc9iGkOgfgHgggvfYlTi5kcgqeTghiTgYcaiAkih5fEfRhsfcf1gqgLkggydue8gCdXh/hVgyhYexe2gAcdghklfcg+c/f6g7fAfyefjybCewghfEfzjXfQhQikf6j2YtfTfhfwbDgscRhciAdXe+dwmBa8fYejjihHkUhJe7apg7bGiNinkydJgdf/dGhdc6eeigixjTiQk1jwdQhCfDmcdxbjdwfJkVjjfhdSfTj1fnhGfvb5c5dpbAlnbMePdPa2eAb0j+cbbljVXIgDjFZ5eCgRe1j0eaoSembZj5eCbKcOg8mHeLcOhSd0f8fWg3c1hgZUlte8bVgriyVZeXXdikhijvfmeHXoiYiuh5nNgekpbfiiciaxa6led3cuf5ijibecWvl1aFsBZXXtn9cbkadRcjb/o+iNgOehajbPenkWepg6kYgNg0j5fxc9fNe0fidBxDfni+unhubHkigic8kLiNfucze2eshzlYcXfni1hBgse6pXgSaYiEctcwghiRkpcOecieYyh5bthYinZod5iJjMbHixezfBeMWccOYNfRe1fcgDaggDhCeQfbkZgQgEf2iElxogjNqXbNkrfJjwjXbbh+d6dHknYsSvipc0nJgEY9ZSdad6cFlKe3gVsfcYeMlTtmdaYApVyLejZ4hVdiiYi6jkeIWodoiNangeX+mLjZhLaWjBi/fNg8hBgQkUg4elied0d8ivhKkbnlfChQc/jlbFWdbodrjHajkrheeHfBZflyrTiSkOh3cDn2W5e+5unHn0dmXPhmbxelj+aqcZbjgviJh8belcrFnOmbbDhoeMfDe9f1dxjOeIh3d4lXrBY/jSjCRWevf6bedIkAhThggDqfnrf8bhpYkjhMlmlYiXVNjte8hmcadZVbaCU19xnpwlLyojTGfTm0lchKghfEeajDc9nTZJXibMcsrKiUccd0mNdogteBjVfBZlp1e/ekcufdlxgWetbXiIkffZa2jIjNoEU7UMoog3jW3VkgjBd6eiYpi0mfZyiGl5nbZcjafZZ9gVh3bAn5kNc2dqfveTaVqVbohOXhdYizrUg5gLeufKbAdldRhubYhyhocTbXbji7UpmYcfcDbVd2cinvacj+jbYwgJZVbdmBi/d4gZgBgKgZgIgRflgHdad4efkzeufUe8e9hKhPeXjYg9gNgTfBh6fOgVf8hGe7evgAdBgghZeNdRg2g2iLdYepfMfSflcBjakFgjgSdZiWdGgHhRenhAkverkggPiHfJg1fnfwfOfzgMdFfFgFgDe+gegRhRgIfkfdj9g4hse3hDeCgAgsipgFZsihi7izd6hZeef5grgueZe7gPdteJivZzfchHgxjBhDfLezgkgjfrfUfUg9hcfvj3ediIfWgZfOd/fqgxeGimhYgRbmcSjbkIfBdEfcdWgDhEf9iVhqhuhKgdfGe+a4dohwere2eFeAg6gRgxf1hlevgFeLj6hCfmd/dfgOgFe0fwfGe+gihUiHcbgachlQkNc5erelc7cvjLe2Yge2h0fejvcLe3fCkhfwgwjShnhmgQiWglhRgDh2eofMkjfAfDh4e1lYgudIfVg4dKkKhac9gjfUc7gzZ2edi2iMbucYeNeRf1jueUgTitfnexfrlLiDgSiaiWkahueMeufQejhUiFf7i3mNgveOhriCfKg5dEhDeAfvekd+fymQjjezfteuhkgBgOefgyd2d9ePl0jQd9hOf4gwffgQhChUfSf+hOiOeTiueOhkebhDeRfndchxgHk2eCfIggg9d2hNguhzgogchshPbJcJnyiTiRgZfCixeJbIgngPiFdrdteGh7hKbaf1eghKgGd8edfnfwiJjXcegOelkbdceEldiifDb0gciYlLgubIbpbOdZoLfBe4cuhbgGgkcNcwgRgtfQdjjtf1hcf2c4fYjHhcbmdLhZhHkslCfShLmifggSh6gGduethlZMZidadihbenh5l+dKcMgvffbsh9frmsfgnyedfLjygBk8kinVcveygdc6eUiugwhcdJaVe7d+ikdydXeTk9kuhZaziFlfcZhDfQdrigeYdggtgRcsejj0iygVepgbgxi2iofAjyj8fAfrjXdbjYbAbJhhcNfGhUc5igbqfQfNa0gNfLfofjdUhIhNeYepcSgigge8gpirdsfzeicMgsfqiWcDhWhZd2d3fSbWcOjphWflfqfgeBf4amkvc/cejigimIiliOkAhLiwhYc0gue+gIfwipgJnMecjhi6c4eyerdWhFfbbIjlq6agh7gMZLeHc6fYfvf6kIdYbLe/feh4dof1g7fegeWNdFfnd0ePkBmbtmiZfzc+ghd7eMj4kja/kjhDfInWa6c+doeQiobphUm+Yzc4cnltfijvgdiAg0dufujScfgMZYkxe3kwdfg0i2ehePjDccdZirezfolYk0e3kUdJl2hAgPdimLd+dRloeifRiveOchdShmkrggeWjfhEczkseMbQb/hueimXealXidd4e1fQkYg3f3gIj5f4fccalLeAilg8kbgEjYfZbyoRjdkCgzhKj1jSdUfifxf+i9h5iXhYkIZSqIo3cMeUliY4fUcfeBfPj6YoT9eXgdfad0l4azZQbEakfgjfbkp5docHa+mqhyk3bseGfXe3gPl3hMbdgkdCeSgRf3mmmikHb3ZGfdeEcieZfAgfiWeChoeVgvfGg7hfhplKd+fjfSgKhngWfdf3gzh7eTgFeveSiGdadjh5g9iFd1e3kOhpe3dqe+gThJkTgihifLfNgve9g0hkdWiddDhSidgRiKggeZhHe+e6i4fAcScfgFfogwdTfDlNgreShtlncffjitgng3hIf2gjh9iShmi2efb1eHf7hqhyj+g3gtiPeMfzjbiuhigPgqexgmdzhrfziJezhPkskSfNjwgeiRhCiPhugxdfhOgvgVgpeufreLY4c/gBg2jMdjffiJhAd/hJgUdsfGhrilj6fnjDhrdveAgjfbgCgQfnjKjgfNd6c6h7htb0ePfqhTfphCeHeMiAf+g6biiQhxdIdciPgvdZhmivgOe9khhyeEgOivgAiZbWhuhdfKe6gMi4jTfEguiGi6imbzfciDgHichKgAgih3iRiXgGexibd2cPcqjEeQeDfVhHiggafEelgfdJemhwdDfkhVgPfle9hrfreIe6cRjhgjfYirgsbYh6ehbZj6eViUgeiYeigehxg8fofzfBhShbece/iTgEgTf6f8i5hvjoiMfFd8dAeudQbtiRfXdUeBfCfIftgtfpgUgweuf9fmgKfVhvhBesfYgEe4gsf7emeKdChSeShBfwg6iWhZZMjQdQbjdYcniMfigXeNiWk3fqkOnEmnjSaGcWmilOevnYj0eqg5gIeLece0qxhNghhZinjteybPjXibfZfMefgZd5b+elgMhzkkhGb5dog+b9elhRc+juf/e9g1a0imcVjSe0eeeWeshCgiiMajhzj8lNdhe1hVeBhdeyhjeZhGoum8ekg6jSghdJhEgjghfcanmTlOlQiJibadktaOdQeojihUdqj0khhZhkhDcPhwcIdXi3kphpaKdMfae9dTfBefhAgeddeOoYkDePh7hZfwm/dccXcdegbmhVd2eqfSh8lac5f/gLcxe0gAilgXimgXgAeohGawi/kWihg5fuhQedc9hjbNm9bmh8mCdBjifEe0hBgZe5hkf5fHbMjPlFg5gmfwhYaXjhgSfAghexilfrkSfBgNguhHkLdIg5X3j/gpfGdejdd7gZfWe1fxfQg7hzb/fYfSiwjSgWiNi0jSetgfeFfioMdrfwhegYbeeBd+ergPcVdJjSZ0mvj9fahKkamXc1e6adhterhtlAhuh1dbakdWkYaoeuZlfDa8i2doiFgXkMiShBhYf6fcfHf1gEgQfhd4i4iqhKgtgZgMjGhBg0ilkUhNckXzgwigc5kWhNiNlffpfzdRg5lPeTnciamTeUhMgzd5aXhtjpjFgJllfYY2ewZgd7eRhsf7rOkkjfewjfali5jkbpjDZlUPg6Yrjah6i5dudckCdEeziWlcjBjUgfhjcfhpgmgGdIjye8ksc9orcBjWeKsemRdMdEiMkgfUpBdhgqgsfLkHmvcHgXYrjzfDiHevbljWrLhnlccKiEipgLaGjsV7g9bagXgTdBfthPsFgWfedNhOfkgEhSgoemcTgUkYatbYgZk9dghEjMhVbEgZYiW5dggjg4k+e/eNhZmcavb9ckkndWe1pibEfTcXlMcrZMiiizi8XfgdiTcDiDdfozi/doZDh8qRgPcUbiZpfFnGoAgEZ4fyjEkjjQglcBi0l8cHdsmDhvdzfdjtYQlhf2epfsgUgOf1f6gYfce0iAjhjFfkf5eXdRfRiYeri/hHfffsgKgNeMgofHdXdQikh/eNgWhYjAc1jBbugej3gWjfd4hleYf3gWfcdPf7fGemh0ewfygoeEgaf1f+gDg9fWhdiohce2fziFdGfshJgsfdd8e1iShlh2hggTZOdnhzf5hwgUeTj/g0hgi0emgZgnhyfVene7hSg8jceqkEcJfHeYfmgDhQkcfsiPf5gjgujjgchnfPg1ikfyikjef4eWeNfYdndmg7gAgthDg7hWiId8dIfni1iWdmd4bmfnf2d/iKg+gHf+fmhkiNhPedc/aXgphSjajCgEhEieizewcaegbbgvdyhacecrfChAeDf0hhdwfTdYhvfgiSfieyh2eKfsj5gKiJfnfwhkhRewcqcKcYikiTdMf1iifTfbiJfygPc+aJgii2kCgqdkgkiOiQZSevhFgreGeVgMhFfPeYdZbuhqjajLerbihRkOgFhEgGgCgMdYfodtiRhIexckd+iCnNipfcgGeOlyj/exeecobgfReFg7f/iVfujUf2jZhggzaElRk9mjm7ZtbcgpdmfmgHgMgncuh+i/gXdkhalqjNdVcdlNgfdWcPlGdbg9iGgJfGgqgyftevhFeQhNdYgYg7jGg6fahzhnjgaYb6d/dYkBgkgXiGeFeKhrd6h6i+a8cpm9nKqwlrZdYccEjijbczi7hNfFhkhDh/gxg8kAlMYTcymtffXdfJb8hBe0cdjXfwZphFfmbEgeg+iXe6pdm4iXivhycQiThigJfdfKiigZdig5hUf7fAetgreYfXbIYMtvoSpBuwYwTOcOgPhFgdavf5gEdLdrgbe8hskBeEeldhjOhAZohOmRhgezkAgigybvgefThqazjNhPgXoneibNixfJgFhDg4fnkbeLk1cobAftdphwj6fUfbcfdcVFSzscsllzqfY4UKjWjrcLflehfygulhizfMm9dbfKhNfPiqcJgAh0iMfGZugnaPj4hNYCgxcmfUcpjdfVb1mnhcgxhNcQgzici0fHf7iKf1gAhMfHdOiThvlKfBcxfEYsU1nkpVslrRWiVKgXfwbmfjgmgIcLjFcmeBjyj4gBj8gIcAd2iDj7g8jJe0ehfgggg9iVc2eEb7g1jfj8iliphwgQiHiHggiwgvfke9mMj6e1fPjHg3j4iKkch7eRe2QoT6xIy+qwtJWkS6j0hodge2ZNgohLhAkMYykSiWhWn2XLUtoXgfiJjTeEnhf8b1jwjXcqctkUc0jelrgffsjYdAcBkscpj5iAfndjbJiFd/fnmNa6degQjghPkRdgfKSGVTq2uMozttY2PHhaeOdqgSaheZjkgnhxZtiBk5fcjMcdcNi7f+etipc6j2gYjYbKkhhCdZiFe7hNixiXiPiRf9e+g7gilKd8eNjNfTeXg5e1iHXfe9iyhViof1f3fIRvYo0xwin9uKbZOznFczc6iYatg1dSitlffyaZj0fZlWZzkQfmjueUeRh8bmgWklkUfvhWjgeTjUkjiqgIb1eqlEdFkEcHiUbTe7f9fafIfSd8eWdJgpgUflgjjIgLd9h7fQfih/eodWgHePdYhkecenfBgihBgKeigadmgbemfCf3fAhifffTfmhZgmfNe6juf/e+g4iKhGe9hJgve5gHdzeIgufCfShChIgxdphEf3dnesc2fehQgNdqifhtdQhshkghiEdzgPgQfAdUh7eMhOhdiYfbdrhfh6fXcTeMgZf7frgQishAe2iIhwf+eBd1fBeohZgHgkf3djfOgVe1eLfJgFfhgchNhXihfebVf5g/gBgJhpZNdohMcdg1iBezglgRexfSgNeacqfYeve2hRiGhrf7fEighzhTfjeMe6fHfXflh4fleleefBeXgjcUfZmTixhHfCgchndSbkh3jRfOiJgWbqjqiIeSYpf5dsillegsgocwfUiievhagmjfgSgxfyhVhLgvf3fvfphmeedKe9fRfyfwgphnkIdAelfefurZjXabZKhpdshsfNd4eMegeJe7fAgtiegigJfXhIc3fveKeBemmRcod3cIile9hxjniJhBhNgAhfg4dsj8kydseNgZcojsgShCgQe2glfvhIhjezkJkYcBawYfbajJinh+iuiEd5eDd5jqfpfiddbsgmdTdyg8gjfydQi4grihfbevfGh7gLeJboghcleNlIfnkflYhhiNdvdgchm0jUZHe5g5dhgmjKX9gaiegviDeCkKdclKjldScfZTctkehzpyf/bQdaj8jTdmjGkBigb7ZAfrc+iOkgiDeydcoApsi7ZVVkjTjth3Y9ZfZSlLkyhmjRh/iDgvild4hzphmQU+d2hdZQfyj2gYffd9ibiAjAeEjEf4migWYFeqZJlclTflg+gnbBcKb+hUlfdrhddFeNhbZkgwhXiJg6cYkuiii3eBa4hyi5cSbbZ4d1h6pye9gRfrjwcii4efgAu6lrWFfBlbYzjpe3fwichwiefYgWfihYj2iTh7YncsXxlsknjpfpeXhAgbgXd6fsdSiEhPfikRhPilheiWd5lSjhhyk3dFYSj/m2cOYZYIbGibrlfFgXjAeYisklixb3qSl0WYbng6ZOhOgIg3gqcqd0dTcThugClvl3aVX0c8YklzpMhuirhejKggf2hQd/efeni2etiBf1dlf5huhhfIg3h8lLhzcWjGmZg9YVYqbXlpkQaUftkheOj1fkiebIt5jrU6awebhngKfdf+g0c3kadiibcijGiTmFVfYPiPbQjeluf4lnaOjuhxlUfid7g0eyhhfVgVeuf3i3jDeDkxnNkFj1bzcFhwjSgUZ5Zrckk0l7jFfZfhlyfDj3d/fCrxkyRzdWhNcLgEe1g3Zrdbkmi0lqdXYig1lOevchhibNjRiojucSZQhKeuiGbsbqhCishkdXdhf6mye5i0fQg0gqe0fhfmcYeVfek7gbXrhgdNglf+kMkoeHiPffl8eWvmkPRsdJjXiahTaocibOibhnjxdDeBgxgJg0XibuZgcwg5tFjGfnhMfrd0elgZbZbkgtkbm7YBdrbHTUeOivhnZHgMb6hskHZdgXhXjCQigRh/nAfoern6UPbBe2jGhtSncXl4Z2jDg2e9mkjhl8cbhkdjeNbFabqnkZgvioeCgWnKlbg4dKfhjPfuZ0igk3gJcoiOhSjbYoZ4kxn8doiWginFducdfhgOf+gFgZf+gWgKfwddcKh6iZjHhJfRdsgO';
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
let lus: Float64Array | undefined;
export function poids(): Float64Array {
  if (!lus) {
    const code = new Map([...ALPHABET].map((c, i) => [c, i]));
    lus = Float64Array.from({ length: POIDS.length / 2 }, (_, i) => (64 * code.get(POIDS[2 * i]!)! + code.get(POIDS[2 * i + 1]!)! - 2048) / 900);
  }
  return lus;
}
/** Applique le réseau à un profil lu sur N points (en cm/s). Les modes que la grille ne porte pas sont laissés à zéro. */
export function fno(u0: number[]): number[] {
  const P = poids(), N = u0.length;
  let p = 0;
  const lire = (n: number) => P.subarray(p, (p += n));
  const [p0, p1] = [lire(W), lire(W)];
  const modes = Math.min(M, Math.ceil(N / 2));
  const cos = Float64Array.from({ length: N }, (_, j) => Math.cos((P2 * j) / N)), sin = Float64Array.from({ length: N }, (_, j) => Math.sin((P2 * j) / N));
  let v = new Float64Array(N * W);
  for (let j = 0; j < N; j++) for (let c = 0; c < W; c++) v[j * W + c] = (u0[j]! / 10) * p0[c]! + p1[c]!;
  for (let l = 0; l < COUCHES; l++) {
    const [Rr, Ri, w, b] = [lire(M * W * W), lire(M * W * W), lire(W * W), lire(W)];
    const z = new Float64Array(N * W);
    for (let k = 0; k < modes; k++) {
      const a = new Float64Array(W), i = new Float64Array(W), x = new Float64Array(W), y = new Float64Array(W);
      for (let j = 0; j < N; j++) for (let c = 0; c < W; c++) {
        a[c]! += (v[j * W + c]! * cos[(k * j) % N]!) / N;
        i[c]! -= (v[j * W + c]! * sin[(k * j) % N]!) / N;
      }
      const double = k ? 2 : 1;
      for (let c = 0; c < W; c++) for (let d = 0; d < W; d++) {
        const [r, m] = [Rr[(k * W + c) * W + d]!, Ri[(k * W + c) * W + d]!];
        x[d]! += double * (a[c]! * r - i[c]! * m);
        y[d]! += double * (a[c]! * m + i[c]! * r);
      }
      for (let j = 0; j < N; j++) for (let d = 0; d < W; d++) z[j * W + d]! += x[d]! * cos[(k * j) % N]! - y[d]! * sin[(k * j) % N]!;
    }
    for (let j = 0; j < N; j++) for (let d = 0; d < W; d++) {
      let s = z[j * W + d]! + b[d]!;
      for (let c = 0; c < W; c++) s += v[j * W + c]! * w[c * W + d]!;
      z[j * W + d] = Math.tanh(s);
    }
    v = z;
  }
  const [q, q0] = [lire(W), lire(1)];
  return Array.from({ length: N }, (_, j) => { let s = q0[0]!; for (let c = 0; c < W; c++) s += v[j * W + c]! * q[c]!; return 10 * s; });
}
/** Erreur relative : taille typique de l’écart, en part de la taille typique de la vraie vague. */
export const erreur = (calcul: number[], vrai: number[]) => Math.sqrt(calcul.reduce((s, c, i) => s + (c - vrai[i]!) ** 2, 0) / vrai.reduce((s, x) => s + x * x, 0));

/** Vraie arrivée, calculée sur 128 points et lue sur 64. */
export const arrivee = (K: number, A: number) => solveur(depart(K, A, 128)).filter((_, j) => j % 2 === 0);
const definitions: Record<string, Definition> = {
  'vagues-hors-du-domaine': {
    titre: { fr: 'Le petit FNO face à d’autres vagues', en: 'The small FNO facing other waves' },
    reglages: {
      A: { nom: { fr: 'Plus grande vitesse au départ', en: 'Highest speed at the start' }, choix: choix([5, 10, 15, 20], 'cm/s'), defaut: 5 },
      K: { nom: { fr: 'Modes dans la vague de départ', en: 'Modes in the starting wave' }, choix: choix([2, 4, 8, 12], ''), defaut: 4 },
    },
    prediction: {
      question: {
        fr: 'Le réseau a appris des vagues de 2 à 10 cm/s, faites de 4 modes au plus. À 5 cm/s avec 4 modes, il se trompe de moins de 1 %. Garde 5 cm/s, mais mets 8 modes dans la vague. Que devient son erreur ?',
        en: 'The network learned waves of 2 to 10 cm/s, made of at most 4 modes. At 5 cm/s with 4 modes, it is wrong by less than 1%. Keep 5 cm/s, but put 8 modes in the wave. What happens to its error?',
      },
      choix: [
        { fr: 'Elle reste sous 2 %', en: 'It stays below 2%' },
        { fr: 'Entre 2 et 10 %', en: 'Between 2 and 10%' },
        { fr: 'Plus de 20 %', en: 'More than 20%' },
      ],
      bonne: 2,
      essai: { A: 5, K: 8 },
      consigne: { fr: 'Garde 5 cm/s et choisis 8 modes.', en: 'Keep 5 cm/s and choose 8 modes.' },
      explication: {
        fr: 'L’erreur passe à 22,3 %. La vitesse est pourtant au milieu de celles apprises. Mais le réseau n’a jamais vu les modes 5 à 8 : rien ne lui a appris qu’ils s’effacent presque en 3 s. Essaie ensuite 20 cm/s avec 4 modes : 34,4 %.',
        en: 'The error goes up to 22.3%. Yet the speed is in the middle of those it learned. But the network has never seen modes 5 to 8: nothing has taught it that they almost vanish in 3 s. Then try 20 cm/s with 4 modes: 34.4%.',
      },
    },
    calculer: (v, langue) => {
      const A = v['A']!, K = v['K']!, fr = langue === 'fr';
      const d = depart(K, A), vrai = arrivee(K, A), calcul = fno(d), e = erreur(calcul, vrai);
      const ecart = e * Math.sqrt(vrai.reduce((s, x) => s + x * x, 0) / vrai.length);
      const courbe = (u: number[]): Point[] => [...u, u[0]!].map((y, j) => ({ x: (100 * j) / u.length, y }));
      const dedans = A <= 10 && K <= 4;
      return {
        images: 1,
        dessin: () => ({
          x: { min: 0, max: 100, pas: 25, nom: fr ? 'place sur l’anneau (cm)' : 'position on the ring (cm)' },
          y: { min: -A, max: A, pas: A === 20 ? 10 : 5, nom: fr ? 'vitesse (cm/s)' : 'speed (cm/s)' },
          series: [
            { nom: fr ? 'départ' : 'start', genre: 'reference', points: courbe(d) },
            { nom: fr ? 'vraie vague après 3 s' : 'true wave after 3 s', genre: 'second', points: courbe(vrai) },
            { nom: fr ? 'réponse du réseau' : 'network’s answer', genre: 'calcul', points: courbe(calcul) },
          ],
        }),
        instant: () => (fr ? `Départ : ${A} cm/s au plus, ${K} modes. Arrivée après 3 s.` : `Start: at most ${A} cm/s, ${K} modes. Arrival after 3 s.`),
        bilan: fr
          ? `Le réseau se trompe de ${nombre(100 * e, langue)} %, soit ${nombre(ecart, langue, 2)} cm/s d’écart typique. Cette vague est ${dedans ? 'dans' : 'hors de'} la famille apprise.`
          : `The network is wrong by ${nombre(100 * e, langue)}%, a typical gap of ${nombre(ecart, langue, 2)} cm/s. This wave is ${dedans ? 'inside' : 'outside'} the family it learned.`,
      };
    },
  },
};
export default definitions;
