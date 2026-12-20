// Un exemple exécutable par chapitre, indépendant des curseurs.
const extraits: Record<string, { titre: [string, string]; code: string }> = {
  adam: {
    titre: [
      'Ajuster les scores de trois épaisseurs',
      'Fit scores for three thicknesses',
    ],
    code: `x = torch.tensor([[-1.], [0.], [1.]])
target = torch.tensor([[.6], [1.], [.6]])
features = torch.exp(-x.square() / 2)
head = nn.Linear(1, 1)
opt = torch.optim.Adam(head.parameters(), lr=.05)
for _ in range(150):
    opt.zero_grad()
    loss = F.mse_loss(head(features), target)
    loss.backward()
    opt.step()
assert loss.item() < .01
print(head(features).detach())`,
  },
  resnet: {
    titre: ['Deux blocs sur la même carte de huit canaux', 'Two blocks on the same eight-channel map'],
    code: `x = torch.randn(2, 8, 12, 12, requires_grad=True)
branch = nn.Sequential(nn.Conv2d(8, 8, 3, padding=1),
                       nn.BatchNorm2d(8), nn.ReLU(),
                       nn.Conv2d(8, 8, 3, padding=1))
u = branch(x)
residual = x + u
dense = torch.cat([x, u], dim=1)
assert residual.shape == x.shape
assert dense.shape[1] == 16
residual.mean().backward()
assert torch.isfinite(x.grad).all()
print(x.grad.norm().item())`,
  },
  lstm: {
    titre: [
      'Conserver la première impulsion, comparer les états',
      'Track the first pulse and compare states',
    ],
    code: `x = torch.zeros(1, 8, 1)
x[0, 0, 0] = 1.
for cell in (nn.RNN, nn.LSTM, nn.GRU):
    net = cell(1, 4, batch_first=True)
    signal, _ = net(x)
    silence, _ = net(torch.zeros_like(x))
    delta = (signal - silence).norm(dim=2)
    assert delta.shape == (1, 8)
    print(cell.__name__, delta.detach())`,
  },
  vit: {
    titre: ['De neuf tuiles à deux scores', 'From nine patches to two scores'],
    code: `img = torch.randn(2, 3, 12, 12)
patch = nn.Conv2d(3, 8, 4, stride=4)
tokens = patch(img).flatten(2).transpose(1, 2)
pos = nn.Parameter(torch.randn(1, 9, 8))
block = nn.TransformerEncoderLayer(
    8, 2, 16, dropout=0., batch_first=True)
z = block(tokens + pos)
s = nn.Linear(8, 2)(z.mean(1))
assert tokens.shape == (2, 9, 8)
assert s.shape == (2, 2)
print(s)`,
  },
  mamba: {
    titre: [
      'Récurrence sélective réduite, à comparer au mode fixe',
      'Reduced selective recurrence versus fixed mode',
    ],
    code: `u = torch.tensor([1., 0., 0., -1., 0., 0.])
def scan(values, selective):
    h = values.new_zeros(())
    states = []
    for value in values:
        step = .05 + .95 * value.abs() if selective else 1.
        a = torch.exp(values.new_tensor(-1.) * step)
        h = a*h + (1-a)*value
        states.append(h)
    return torch.stack(states)
fixed = scan(u, False)
adaptive = scan(u, True)
assert adaptive[2] > fixed[2]
print(torch.stack([u, fixed, adaptive], 1))`,
  },
  gcn: {
    titre: ['Deux graphes égaux à une permutation près', 'Two graphs equal up to permutation'],
    code: `a = torch.tensor([[0.,1.,0.],[1.,0.,1.],[0.,1.,0.]])
x = torch.tensor([[6.],[0.],[0.]])
project = nn.Linear(1, 2, bias=False)
def layer(a, x):
    m = a + torch.eye(len(a))
    d = m.sum(1).rsqrt()
    return (d[:,None]*m*d[None,:]) @ project(x)
p = torch.tensor([2,0,1])
h = layer(a, x)
assert torch.allclose(layer(a[p][:,p], x[p]), h[p])
print(h)`,
  },
  vae: {
    titre: ['Gradient variationnel sur deux pixels', 'Variational gradient on two pixels'],
    code: `x = torch.tensor([[0.,1.],[1.,0.]])
enc, dec = nn.Linear(2, 2), nn.Linear(1, 2)
mu, log_var = enc(x).chunk(2, dim=1)
z = mu + (.5*log_var).exp()*torch.randn_like(mu)
bce = F.binary_cross_entropy_with_logits(
    dec(z), x, reduction='sum')
kl = .5*(mu.square()+log_var.exp()-1-log_var).sum()
loss = (bce + kl)/len(x)
loss.backward()
assert z.shape == (2,1) and kl.item() >= 0
print(loss.item())`,
  },
  gan: {
    titre: ['Séparer les gradients des deux adversaires', 'Separate the two opponents’ gradients'],
    code: `g = nn.Sequential(nn.Linear(2, 4), nn.Tanh())
d = nn.Linear(4, 1)
real = torch.ones(8, 4)
fake = g(torch.randn(8, 2))
ld = F.softplus(-d(real)).mean()
ld = ld + F.softplus(d(fake.detach())).mean()
ld.backward()
assert g[0].weight.grad is None
torch.optim.SGD(d.parameters(), lr=.1).step()
d.requires_grad_(False)
lg = F.softplus(-d(fake)).mean()
lg.backward()
torch.optim.SGD(g.parameters(), lr=.1).step()
print(ld.item(), lg.item())`,
  },
  ddpm: {
    titre: ['Apprendre à estimer le bruit à un niveau fixé', 'Learn a noise estimate at one fixed level'],
    code: `img = torch.zeros(4, 1, 8, 8)
img[:, :, :, 3] = 1.
eps = torch.randn_like(img)
noisy = .8*img + .6*eps
net = nn.Sequential(nn.Conv2d(1, 8, 3, padding=1),
                    nn.SiLU(), nn.Conv2d(8, 1, 3, padding=1))
loss = F.mse_loss(net(noisy), eps)
loss.backward()
torch.optim.Adam(net.parameters()).step()
estimate = (noisy - .6*net(noisy))/.8
assert estimate.shape == img.shape
print(loss.item())`,
  },
  unet: {
    titre: ['Petit encodeur-décodeur avec copie des détails', 'Small encoder-decoder with a skip connection'],
    code: `x = torch.randn(2, 1, 16, 16)
skip = F.relu(nn.Conv2d(1, 4, 3, padding=1)(x))
low = nn.Conv2d(4, 8, 3, padding=1)(F.max_pool2d(skip, 2))
up = F.interpolate(low, scale_factor=2)
joined = torch.cat([skip, up], dim=1)
mask = nn.Conv2d(12, 1, 1)(joined).sigmoid()
assert mask.shape == x.shape
print(mask.min().item(), mask.max().item())`,
  },
  tcn: {
    titre: [
      'Tester une convolution causale en perturbant le futur',
      'Test a causal convolution by changing future data',
    ],
    code: `net = nn.Conv1d(1, 4, 3, dilation=2)
def run(x):
    return net(F.pad(x, (4,0)))
x = torch.randn(2, 1, 12)
out = run(x)
x[:, :, 8:] += 10
assert torch.allclose(out[:,:,:8], run(x)[:,:,:8])
assert not torch.allclose(out[:,:,8:], run(x)[:,:,8:])
print(out.shape)`,
  },
  pinn: {
    titre: ['Dériver la température par rapport au temps', 'Differentiate temperature with respect to time'],
    code: `net = nn.Sequential(nn.Linear(1, 8), nn.Tanh(), nn.Linear(8, 1))
t = torch.linspace(0, 1, 16)[:,None].requires_grad_()
u = net(t)
du = torch.autograd.grad(u.sum(), t, create_graph=True)[0]
loss = (du + u).square().mean() + (u[0]-1).square().mean()
loss.backward()
torch.optim.Adam(net.parameters()).step()
assert du.shape == t.shape
print(loss.item())`,
  },
  moe: {
    titre: ['Router quatre jetons vers deux experts', 'Route four tokens to two experts'],
    code: `x = torch.randn(4, 8)
scores = nn.Linear(8, 2)(x)
weights = scores.softmax(-1)
route = weights.argmax(-1)
y = torch.zeros_like(x)
for i in range(2):
    expert = nn.Linear(8, 8)
    rows = route == i
    y[rows] = expert(x[rows])*weights[rows,i:i+1]
assert y.shape == x.shape
print(route.bincount(minlength=2))`,
  },
  hopfield: {
    titre: ['Rappeler un motif de quatre signes', 'Recall a four-sign pattern'],
    code: `p = torch.tensor([1.,-1.,-1.,1.])
w = torch.outer(p,p) - torch.eye(4)
s = p.clone()
s[0] *= -1
for i in range(4):
    energy = -.5*s@w@s
    field = w[i]@s
    if field != 0:
        s[i] = field.sign()
    assert -.5*s@w@s <= energy
assert torch.equal(p, s)
print(s)`,
  },
  distill: {
    titre: ['Transmettre les probabilités d’un enseignant', 'Transfer teacher probabilities'],
    code: `x = torch.randn(5, 6)
teacher = nn.Linear(6, 3)
student = nn.Linear(6, 3, bias=False)
T = 2.
p = (teacher(x).detach()/T).softmax(-1)
q = (student(x)/T).log_softmax(-1)
loss = T*T*F.kl_div(q,p,reduction='batchmean')
loss.backward()
assert teacher.weight.grad is None
assert student.weight.grad is not None
print(loss.item())`,
  },
  quant: {
    titre: ['Quantifier réellement les poids d’une couche', 'Quantise the weights of one layer'],
    code: `layer = nn.Linear(4, 2)
x = torch.randn(3, 4)
w = layer.weight.detach()
scale = w.abs().amax(dim=1, keepdim=True)/127
q = (w/scale).round().clamp(-127,127).to(torch.int8)
out = F.linear(x, q.float()*scale, layer.bias)
err = (out-layer(x)).abs().max()
assert q.element_size() == 1
print(err.item())`,
  },
  recherche: {
    titre: ['Rechercher des notices par produit scalaire', 'Retrieve manuals by dot product'],
    code: `docs = torch.tensor([[1.,0.],[0.,1.],[1.,1.]])
q = torch.tensor([[2.,1.],[1.,2.]])
score = F.normalize(q) @ F.normalize(docs).T
top = score.topk(2).indices
labels = torch.tensor([0,1])
recall = (top == labels[:,None]).any(1).float().mean()
assert recall.item() == 1.
print(top)`,
  },
  planet: {
    titre: ['Évaluer trois plans de huit commandes', 'Evaluate three eight-action plans'],
    code: `dy = torch.tensor([[0.]*8,[2.,2.,0.,0.,0.,0.,-2.,-2.]])
dy = torch.cat([dy,-dy[1:]], dim=0)
y = dy.cumsum(1)
x = torch.arange(2,18,2)
blocked = ((x >= 5) & (x <= 11) & (y.abs() <= 3))
assert blocked.any(1).tolist() == [True,False,False]
print(y[:,:2])`,
  },
  risque: {
    titre: ['Réserver les lots avant de calculer les scores', 'Split batches before computing scores'],
    code: `groups = torch.tensor([1,1,2,2,3,3])
x = torch.tensor([[0.],[1.],[.1],[.9],[.2],[.8]])
labels = torch.tensor([0,1,0,1,0,1])
train = groups != 3
model = nn.Linear(1, 2)
opt = torch.optim.SGD(model.parameters(), lr=.5)
for _ in range(50):
    opt.zero_grad()
    F.cross_entropy(model(x[train]), labels[train]).backward()
    opt.step()
with torch.no_grad():
    pred = model(x[~train]).argmax(1)
    assert pred.tolist() == [0,1]
    print(pred)`,
  },
  inithe: {
    titre: ['Suivre les gradients dans quatre couches', 'Trace gradients through four layers'],
    code: `layers = nn.ModuleList(nn.Linear(32,32) for _ in range(4))
x = torch.randn(16, 32)
for layer in layers:
    nn.init.kaiming_normal_(layer.weight, nonlinearity='relu')
    nn.init.zeros_(layer.bias)
    x = layer(x).relu()
    print(x.square().mean().item())
x.sum().backward()
for layer in layers:
    assert torch.isfinite(layer.weight.grad).all()
    print(layer.weight.grad.norm().item())`,
  },
  cachekv: {
    titre: [
      'Attention causale à quatre têtes de requêtes et deux têtes KV',
      'Causal attention with four query heads and two KV heads',
    ],
    code: `x = torch.randn(1, 6, 8)
def heads(n):
    v = nn.Linear(8, n*2)(x)
    return v.view(1,6,n,2).transpose(1,2)
q,k,v = heads(4),heads(2),heads(2)
out = F.scaled_dot_product_attention(
    q,k,v,is_causal=True,enable_gqa=True)
assert out.shape == (1,4,6,2)
expected = v[:,:,0].repeat_interleave(2,dim=1)
assert torch.allclose(out[:,:,0],expected,atol=1e-6)
print(out.shape)`,
  },
  partage: {
    titre: ['Recomposer la sortie après deux calculs locaux', 'Reassemble two local matrix products'],
    code: `x = torch.randn(3, 4)
w = torch.randn(4, 8)
cols = w.chunk(2, dim=1)
parts = [x @ chunk for chunk in cols]
y = torch.cat(parts, dim=1)
assert torch.allclose(y, x @ w, atol=1e-6)
print([z.shape for z in parts], y.shape)`,
  },
  lora: {
    titre: ['Vérifier la fusion de la mise à jour', 'Check the merged update'],
    code: `x = torch.randn(3, 8)
w = torch.randn(8, 8)
a = nn.Parameter(torch.randn(2,8))
b = nn.Parameter(torch.zeros(8,2))
target = torch.zeros_like(x)
out = x@w.T + x@a.T@b.T
F.mse_loss(out,target).backward()
torch.optim.SGD([a,b],lr=.01).step()
merged = w + b@a
assert torch.allclose(x@merged.T,x@w.T+x@a.T@b.T,atol=1e-5)
print(a.numel()+b.numel(),w.numel())`,
  },
  fttab: {
    titre: [
      'Transformer trois colonnes en une prédiction par ligne',
      'Turn three fields into a prediction per row',
    ],
    code: `x = torch.tensor([[.1,.2,.3],[.3,.1,.2]])
w = nn.Parameter(torch.randn(3,8))
b = nn.Parameter(torch.randn(3,8))
tokens = x.unsqueeze(-1)*w + b
cls = nn.Parameter(torch.zeros(1,1,8))
z = torch.cat([cls.expand(len(x),1,8),tokens],1)
block = nn.TransformerEncoderLayer(
    8, 2, 16, batch_first=True, dropout=0.)
logits = nn.Linear(8,2)(block(z)[:,0])
assert logits.shape == (2,2)
print(logits)`,
  },
  timesfm: {
    titre: ['Décoder deux blocs sans lire le futur', 'Decode two patches without future leakage'],
    code: `series = torch.arange(16.).view(1,16)
projection = nn.Linear(4,8)
block = nn.TransformerEncoderLayer(
    8, 2, 16, batch_first=True, dropout=0.)
read = nn.Linear(8,4)
for _ in range(2):
    patches = series.unfold(1,4,4)
    n = patches.shape[1]
    mask = torch.ones(n,n,dtype=torch.bool).triu(1)
    z = block(projection(patches),src_mask=mask)
    series = torch.cat([series,read(z[:,-1])],1)
assert series.shape == (1,24)
print(series[:,16:22])`,
  },
  croisee: {
    titre: ['Faire lire six régions à trois mots', 'Attend to six regions from three words'],
    code: `text = torch.randn(2, 3, 8)
image = torch.randn(2, 6, 8)
read = nn.MultiheadAttention(8, 2, batch_first=True)
z, weights = read(text, image, image)
assert weights.shape == (2,3,6)
assert torch.allclose(weights.sum(2),torch.ones(2,3))
gate = nn.Parameter(torch.zeros(()))
out = text + gate.tanh()*z
assert torch.equal(text,out)
print(z.shape)`,
  },
  wam: {
    titre: ['Confronter les décisions et les positions futures', 'Compare decisions and future positions'],
    code: `# [B, 3] → [B, 8] → [B, 2]
obs = torch.tensor([[4.,5.,1.],[4.,-5.,-1.]])
shared = nn.Sequential(nn.Linear(3,8), nn.ReLU())
act = nn.Linear(8, 2)
predict = nn.Linear(10, 2)
h = shared(obs)
u = act(h)
next_xy = predict(torch.cat([h,u],1))
target = torch.tensor([[2.,-1.],[2.,1.]])
future = obs[:,:2] + target
loss = F.mse_loss(u,target)+F.mse_loss(next_xy,future)
loss.backward()
assert shared[0].weight.grad is not None
print(loss.item())`,
  },
};
export const blocs = Object.fromEntries(
  Object.entries(extraits).map(([id, e]) => [
    id,
    {
      ...e,
      code: `import torch
from torch import nn
import torch.nn.functional as F

torch.manual_seed(7)
torch.set_num_threads(1)
${e.code}`,
    },
  ]),
);
