# JSAE - Steve.io

_LYOEN Quentin_,
_FANTUZ-CHROBO Léo_, 
_LECOCQ Dylan_ 

## Présentation

Pour ce projet, nous avions pour consigne de réaliser en équipe un jeu similaire à Agar.io, en multijoueur.  
Nous avons décidé de nous inspirer de la direction artistique du jeu 
[Minecraft](https://www.minecraft.net/fr-fr), ainsi, beaucoup d'assets utilisés dans notre projet proviennent de celui-ci.

## Stack technique

![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/css3-%231572B6.svg?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-black?style=for-the-badge&logo=socket.io&badgeColor=010101)

## Diagramme de séquence

Voici un diagramme de séquence qui représente les interactions entre le joueur, le serveur et tous les autres joueurs :  

![Diagramme de séquence](images/readme/diag_seq.png)

## Difficultés techniques rencontrées

Au départ, le déplacement du joueur était intégralement géré côté client, 
cependant, après réflexion, nous nous sommes rendu compte que cette solution
n'était pas optimale du point de vue de la sécurité.  
En effet, un joueur aurait pu, grâce à un client modifié ou malveillant, 
modifier la façon dont le déplacement s'effectuait et ainsi 
gagner un avantage sur les autres joueurs.  
Pour cette raison, nous avons décidé de déplacer toute la logique du déplacement côté serveur. 
Cependant, nous avons rencontré des problèmes lors de l'implémentation de celle-ci, 
en particulier le déplacement au clavier, notamment quelles informations devaient être envoyées par le client, 
et comment transmettre le changement de position aux joueurs, 
les calculs de déplacement étant déjà faits, ceux-ci n'ont pas nécessité de réflexion.
Pour régler ce problème, nous nous sommes réunis sur cette fonctionnalité pendant une séance, 
et avons avant tout experimenté l'envoi de différentes informations, 
jusqu'à déterminer qu'envoyer l'ensemble des touches pressées, adapter un calcul similaire à celui du 
déplacement à la souris en fonction des touches, et renvoyer au client le joueur avec sa nouvelle position
permet d'obtenir le résultat souhaité (mouvement diagonal, etc.).

Nous avons également eu des difficultés à implémenter la caméra qui suit le joueur.  
Dans les premières versions du jeu, la caméra devait être déplacée en scrollant, 
ce qui posait un gros problème en termes de jouabilité.  
Afin d'améliorer le gameplay du jeu, il a donc été décidé d'avoir une caméra fixée 
sur le joueur et qui garde celui-ci au centre de l'écran.  
Léo était en charge de cette fonctionnalité et a rencontré des problèmes pour 
le chargement des images (avatars) des joueurs et le suivi de celles-ci.  
En effet, soit les images se chargeaient mais clignotaient très rapidement, ou alors 
elles ne se chargeaient pas du tout et par conséquent l'avatar n'était pas visible.  
Léo est parvenu à avoir un résultat concluant en déplaçant 
l'ordre de chargement des images, et en ajustant leur affichage.

## Points d'amélioration

Notre projet pourrait encore être amélioré, notamment en implémentant les 
fonctionnalités suivantes : 
- Caméra qui s'éloigne (dézoome) en fonction de la taille du joueur  
- Gestion d'une carte beaucoup plus grande  
- Ajout d'une inertie lors des mouvements  
- Compatibilité avec d'autres appareils (smartphone, tablette...)
- Possibilité de se séparer comme sur Agar.io
- Ajout de nouveaux modes de jeu  

## Nos réussites 

Nous sommes fiers du gameplay du jeu, en effet, la caméra qui suit le joueur, 
les différents bonus et le contrôle du joueur sont plutôt bien réussis et
donnent une bonne jouabilité au jeu et le rendent plus amusant.  
Étant donné que nous aimons tous les trois Minecraft, la direction artistique 
de notre jeu nous plaît beaucoup et nous permet de faire référence à quelque chose
qui nous tient à cœur.