// Extraits autonomes. Préserver les espaces ASCII à la copie.
export const pytorch = {
  mlp: `import torch
from torch import nn

x = torch.tensor([[1., .25]])
net = nn.Sequential(
    nn.Linear(2, 2), nn.ReLU(),
    nn.Linear(2, 1)
)
with torch.no_grad():
    net[0].weight.copy_(torch.tensor(
        [[1., -1.], [-1., 1.]]
    ))
    net[0].bias.zero_()
    net[2].weight.fill_(1.)
    net[2].bias.fill_(-.5)
s = net(x)
(s.square() / 2).backward()
g = net[2].weight.grad[0, 0]
print(s.item(), g.item())
assert (s.item(), g.item()) == (.25, .1875)`,
  cnn: `import torch
from torch import nn

x = torch.tensor([
    [0, 0, 1, 1, 1],
    [0, 0, 1, 1, 1],
    [0, 0, 0, 1, 1],
    [0, 0, 0, 1, 1]
]).float()[None, None]
k = torch.tensor([[-1., 1.], [-1., 1.]])
filtre = nn.Conv2d(1, 1, 2, bias=False)
with torch.no_grad():
    filtre.weight[0, 0].copy_(k)
y = filtre(x)
print(y[0, 0])
assert y.shape == (1, 1, 3, 4)
assert y[0, 0].tolist() == [
    [0, 2, 0, 0], [0, 1, 1, 0], [0, 0, 2, 0]
]`,
  transformer: `import torch
from torch import nn
from torch.nn.functional import (
    scaled_dot_product_attention as sdpa
)

x = torch.tensor([[1., 0.], [0., 1.],
                  [0., 0.]])[None]
q = k = x
v = x @ torch.tensor([[2.], [8.]])
z = sdpa(q, k, v)
print(z[0, :, 0])
assert abs(z[0, 0, 0].item() - 2.99302) < 1e-5
assert sdpa(q, k, v, is_causal=True)[0, 0, 0] == 2

torch.manual_seed(0)
bloc = nn.TransformerEncoderLayer(
    d_model=2, nhead=2, dim_feedforward=8,
    dropout=0., batch_first=True
)
assert bloc(x).shape == (1, 3, 2)`,
};
