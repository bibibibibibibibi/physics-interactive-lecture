import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const limbBones = ['hips','head','leftUpperArm','leftLowerArm','leftHand','rightUpperArm',
  'rightLowerArm','rightHand','leftUpperLeg','leftLowerLeg','leftFoot','leftToes',
  'rightUpperLeg','rightLowerLeg','rightFoot','rightToes'];
const file = new URL('./angular-skater-avatar.glb?v=avatar-sample-a',import.meta.url).href;

async function readAvatar() {
  const {parser,scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(file);
  const {nodes,extras}=parser.json;
  const bones = {};
  for (const key of limbBones) {
    const index=nodes.findIndex(node=>node.name===extras?.skatingBones?.[key]);
    if (index>=0) bones[key] = await parser.getDependency('node',index);
    if (!bones[key]) throw new Error('The skating avatar is missing the bone '+key);
  }
  return {scene,bones,yaw:extras?.skatingYaw ?? 0,soleY:extras?.skatingSoleY};
}

function joint(T, start, end, length1, length2, pole) {
  const direction=end.clone().sub(start);
  const reach=T.MathUtils.clamp(direction.length(),Math.abs(length1-length2)+.002,length1+length2-.001);
  direction.normalize();
  const along=(length1**2-length2**2+reach**2)/(2*reach);
  const offset=Math.sqrt(Math.max(0,length1**2-along**2));
  const outward=pole.clone().addScaledVector(direction,-pole.dot(direction)).normalize();
  return {
    middle: start.clone().addScaledVector(direction,along).addScaledVector(outward,offset),
    end: start.clone().addScaledVector(direction,reach),
  };
}

function buildRunner(T, span, tone) {
  const root=new T.Group();
  const line=new T.Shape();
  line.moveTo(-.45,.075);
  line.quadraticCurveTo(-.40,.025,-.23,0);
  line.lineTo(.31,0);
  line.quadraticCurveTo(.44,.009,.52,.077);
  line.lineTo(.43,.093);
  line.quadraticCurveTo(.34,.065,.24,.064);
  line.lineTo(-.43,.071);
  line.closePath();
  const geometry=new T.ExtrudeGeometry(line,{depth:.021,bevelThickness:.006,bevelSize:.006,bevelSegments:2,curveSegments:12});
  geometry.rotateY(-Math.PI/2);
  const blade=new T.Mesh(geometry,tone);
  blade.position.x=.0105;
  blade.castShadow=true;
  root.add(blade);
  const mounts=new T.BoxGeometry(.101,.104,.102);
  for (const z of [-.22,.28]) {
    const mount=new T.Mesh(mounts,tone);
    mount.position.set(0,.114,z);
    mount.castShadow=true;
    root.add(mount);
  }
  root.scale.setScalar(span);
  return root;
}

export async function loadImportedSkater(T) {
  const {scene:artist,bones,yaw,soleY}=await readAvatar();
  const group=new T.Group();
  group.name='Figure skater';
  group.add(artist);
  artist.rotation.y=yaw;
  artist.updateMatrixWorld(true);
  const measured=new T.Box3().setFromObject(artist,true);
  // The exported shoe sole excludes unused vertices below the visible mesh.
  const floor=Number.isFinite(soleY) ? soleY : measured.min.y;
  const height=measured.max.y-floor;
  if (!Number.isFinite(height) || height < .01) throw new Error('The skating avatar has no measurable height');
  const scale=1.79/height;
  artist.scale.multiplyScalar(scale);
  artist.updateMatrixWorld(true);
  const at=node=>group.worldToLocal(node.getWorldPosition(new T.Vector3()));
  const rest=new Map(Object.values(bones).map(bone=>[bone,bone.quaternion.clone()]));
  const orient=node=>group.getWorldQuaternion(new T.Quaternion()).invert()
    .multiply(node.getWorldQuaternion(new T.Quaternion()));
  const hip=at(bones.hips);
  const headRest=orient(bones.head);
  const legs=[];
  const arms=[];
  const steel=new T.MeshStandardMaterial({color:0xd8e3ea,metalness:.62,roughness:.24});
  for (const side of ['left','right']) {
    const upper=bones[side+'UpperLeg'], lower=bones[side+'LowerLeg'], foot=bones[side+'Foot'];
    const footAt=at(foot);
    const toeDirection=at(bones[side+'Toes']).sub(footAt).setY(0);
    const span=toeDirection.length()*1.93;
    const runner=buildRunner(T,span,steel);
    const forward=toeDirection.normalize();
    const runnerOrientation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),forward);
    const runnerOffset=forward.clone().multiplyScalar(.054);
    runnerOffset.y=floor*scale-footAt.y-span*.154;
    group.add(runner);
    legs.push({upper,lower,foot,orient:orient(foot),footAt,runner,runnerOffset,runnerOrientation,
      lengths:[at(upper).distanceTo(at(lower)),at(lower).distanceTo(at(foot))]});
    const top=bones[side+'UpperArm'], fore=bones[side+'LowerArm'], hand=bones[side+'Hand'];
    arms.push({upper:top,lower:fore,hand,
      lengths:[at(top).distanceTo(at(fore)),at(fore).distanceTo(at(hand))]});
  }
  const [support,free]=legs;
  artist.traverse(object=>{
    if (!object.isMesh) return;
    object.castShadow=true;
    object.receiveShadow=!/eye|gland|teeth|wig/i.test(object.name);
    object.frustumCulled=false;
  });
  const aimFrom=new T.Vector3(), aimTo=new T.Vector3(), origin=new T.Vector3();
  const q=new T.Quaternion(), world=new T.Quaternion(), parent=new T.Quaternion();
  function aim(bone,child,direction) {
    bone.getWorldPosition(origin);
    aimFrom.copy(child.getWorldPosition(aimFrom)).sub(origin).normalize();
    aimTo.copy(direction).transformDirection(group.matrixWorld);
    q.setFromUnitVectors(aimFrom,aimTo).multiply(bone.getWorldQuaternion(world));
    bone.quaternion.copy(bone.parent.getWorldQuaternion(parent).invert().multiply(q));
    bone.updateWorldMatrix(false,true);
  }
  function holdOrientation(bone,rotation) {
    group.getWorldQuaternion(world).multiply(rotation);
    bone.quaternion.copy(bone.parent.getWorldQuaternion(parent).invert().multiply(world));
    bone.updateWorldMatrix(false,true);
  }
  function reach(upper,lower,tip,lengths,to,pole) {
    const start=at(upper);
    const solved=joint(T,start,to,...lengths,pole);
    aim(upper,lower,solved.middle.sub(start));
    aim(lower,tip,solved.end.sub(at(lower)));
  }

  function pose(amount=0) {
    const blend=T.MathUtils.smoothstep(amount,0,1);
    artist.position.set(0,0,0);
    for (const [bone,rotation] of rest) bone.quaternion.copy(rotation);
    group.updateMatrixWorld(true);
    const gaze=new T.Quaternion().setFromEuler(new T.Euler(-.046,.325-.18*blend,0));
    holdOrientation(bones.head,gaze.multiply(headRest));
    for (const [index,arm] of arms.entries()) {
      const side=index===0 ? 1 : -1;
      const shoulder=at(arm.upper);
      const armLength=arm.lengths[0]+arm.lengths[1];
      const extended=shoulder.clone().add(new T.Vector3(armLength*.94*side,-.035,.055));
      const gathered=new T.Vector3(hip.x-.075*side,shoulder.y-(index===0?.143:.204),hip.z+(index===0?.208:.255));
      reach(arm.upper,arm.lower,arm.hand,arm.lengths,extended.lerp(gathered,blend),
        new T.Vector3(side*(.55-.14*blend),-.34+.14*blend,-.48+.89*blend));
    }
    const planted=new T.Vector3(hip.x,support.footAt.y+.024,hip.z+.015);
    reach(support.upper,support.lower,support.foot,support.lengths,planted,new T.Vector3(0,.06,1));
    holdOrientation(support.foot,support.orient);

    const wide=new T.Vector3(hip.x-.155,free.footAt.y+.43,hip.z+.129);
    const narrow=new T.Vector3(hip.x+.071,free.footAt.y+.121,hip.z+.159);
    reach(free.upper,free.lower,free.foot,free.lengths,wide.lerp(narrow,blend),
      new T.Vector3(-.98+.47*blend,.05,.38+.53*blend));
    const tip=new T.Quaternion().setFromEuler(new T.Euler(.27*(1-blend),-.19*(1-blend),.44*(1-blend)));
    holdOrientation(free.foot,tip.clone().multiply(free.orient));

    // The model spins around the blade that is in contact with the ice.
    const center=at(support.foot).add(support.runnerOffset);
    artist.position.sub(center);
    group.updateMatrixWorld(true);
    support.runner.position.set(0,0,0);
    support.runner.quaternion.copy(support.runnerOrientation);
    free.runner.position.copy(at(free.foot)).add(free.runnerOffset.clone().applyQuaternion(tip));
    free.runner.quaternion.copy(tip).multiply(free.runnerOrientation);
  }
  pose();
  return {
    group,pose,hand:()=>bones.leftHand.getWorldPosition(new T.Vector3()),
    dispose() {
      const resources=new Set();
      group.traverse(node=>{
        if (node.geometry) resources.add(node.geometry);
        for (const material of [].concat(node.material ?? [])) {
          resources.add(material);
          for (const value of Object.values(material)) if(value?.isTexture) resources.add(value);
        }
      });
      resources.forEach(item=>item.dispose());
      group.removeFromParent();
    },
  };
}
