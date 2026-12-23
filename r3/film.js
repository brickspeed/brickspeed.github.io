()=>{const D=BSDrop.dbg,K=BSDrop.dbgK;window.__cv=null;
 /* one step of the game on the fake clock, without drawing */
 window.__st1=(dt)=>{const S=D.S();if(!S)return;if(D.sc())D.sc().visible=false;__vt+=dt*1000;if(K.NT()){__cb&&__cb(__vt)}else D.frame(dt)};
 window.__drv=(dt)=>{const S=D.S();if(!S)return;__pstep(dt)};
 window.__go2=(n,dt)=>{for(let i=0;i<n;i++){__drv(dt);__st1(dt)}};
 window.__snap=(cam,q)=>{const S=D.S(),C=D.cam(),N=K.NT(),T0=0,b=N&&N.R.B0&&N.R.B0.B;D.sc().visible=true;if(cam){const f=new Function('S','b','C','t','N','D',cam);f(S,b,C,q||0,N,D)}C.updateProjectionMatrix();D.render();return __cv.toDataURL('image/jpeg',.94)};return 1}
