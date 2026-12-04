import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS,narrativeAt,chapterStop,pagePoint} from './bookTimeline.js';
test('all chapter stops map to the correct stable chapter',()=>{CHAPTERS.forEach((c,i)=>{const n=narrativeAt(c.stop);assert.equal(n.index,i);assert.equal(n.turn,0);assert.equal(chapterStop(c.id),c.stop)})});
test('scroll state is bounded, deterministic and reversible',()=>{for(let i=0;i<=1000;i++){const p=i/1000;const n=narrativeAt(p);assert.ok(n.turn>=0&&n.turn<=1);assert.deepEqual(n,narrativeAt(p));assert.ok(n.next>=n.index)}assert.equal(narrativeAt(-1).index,0);assert.equal(narrativeAt(2).index,CHAPTERS.length-1)});
test('page deformation anchors the spine and lands flat on both sides',()=>{for(const t of [0,.2,.5,.8,1])assert.deepEqual(pagePoint(0,.5,t),[0,0]);for(const u of [.1,.5,1]){const [a,z]=pagePoint(u,.5,0);const [b,w]=pagePoint(u,.5,1);assert.ok(Math.abs(a-u*2.6)<1e-8);assert.ok(Math.abs(b+u*2.6)<1e-8);assert.ok(Math.abs(z)+Math.abs(w)<1e-8)}assert.ok(pagePoint(1,.5,.5)[1]>2)});
