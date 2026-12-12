const LOCK_ENABLED = true; // false desactiva el bloqueo por completo; true lo activa
const UNLOCK_AT = new Date( '2026-12-14T00:00:00-06:00' ); // 00:00 en Guatemala (UTC-6, sin horario de verano)
const lockEl = document.getElementById( 'lockScreen' );
const lDays = document.getElementById( 'lDays' );
const lHours = document.getElementById( 'lHours' );
const lMins = document.getElementById( 'lMins' );
const lSecs = document.getElementById( 'lSecs' );
const onUnlock = [];
let clockOffset = 0;
let unlocked = false;
let lockTimer;

// acceso del desarrollador: mantener presionado el candado y escribir la clave (se guarda solo su hash, no la clave)
const DEV_SALT = 'cumple-valeria';
const DEV_HASH = 'ecf2a5aba3b3dc8dc02cb60dc73374f72c4d0db88fc854b16d48ef5592b6e8b6';
const DEV_KEY = 'dev-ok';
const devPanel = document.getElementById( 'devPanel' );
const devPass = document.getElementById( 'devPass' );
const devMsg = document.getElementById( 'devMsg' );
const lockIcon = document.getElementById( 'lockIcon' );
let holdTimer = null;

function devPassed(){
	try { return sessionStorage.getItem( DEV_KEY ) === '1'; } catch( e ){ return false; }
}

function sha256( text ){
	return crypto.subtle.digest( 'SHA-256', new TextEncoder().encode( text ) ).then( function( buf ){
		return Array.from( new Uint8Array( buf ) ).map( function( b ){ return b.toString( 16 ).padStart( 2, '0' ); } ).join( '' );
	} );
}

function openDev(){
	devMsg.textContent = '';
	devPass.value = '';
	devPanel.classList.add( 'open' );
	setTimeout( function(){ devPass.focus(); }, 50 );
}

function closeDev(){
	devPanel.classList.remove( 'open' );
	devPass.blur();
}

function tryDev(){
	if( !( window.crypto && crypto.subtle ) ){
		devMsg.textContent = 'requiere https';
		return;
	}
	sha256( DEV_SALT + ':' + devPass.value ).then( function( hash ){
		if( hash === DEV_HASH ){
			try { sessionStorage.setItem( DEV_KEY, '1' ); } catch( e ){}
			closeDev();
			unlock();
		} else {
			devMsg.textContent = 'no es esa';
			devPanel.classList.remove( 'shake' );
			void devPanel.offsetWidth;
			devPanel.classList.add( 'shake' );
		}
	} );
}

function holdStart(){
	lockIcon.classList.add( 'holding' );
	holdTimer = setTimeout( function(){
		holdTimer = null;
		lockIcon.classList.remove( 'holding' );
		openDev();
	}, 1500 );
}

function holdEnd(){
	if( holdTimer ){ clearTimeout( holdTimer ); holdTimer = null; }
	lockIcon.classList.remove( 'holding' );
}

lockIcon.addEventListener( 'pointerdown', holdStart );
[ 'pointerup', 'pointerleave', 'pointercancel' ].forEach( function( ev ){ lockIcon.addEventListener( ev, holdEnd ); } );
lockIcon.addEventListener( 'contextmenu', function( e ){ e.preventDefault(); } );
document.getElementById( 'devGo' ).addEventListener( 'click', tryDev );
devPass.addEventListener( 'keydown', function( e ){
	if( e.key === 'Enter' ) tryDev();
	if( e.key === 'Escape' ) closeDev();
} );
lockEl.addEventListener( 'click', function( e ){
	if( devPanel.classList.contains( 'open' ) && !devPanel.contains( e.target ) && !e.target.closest( '.lock-icon' ) ) closeDev();
} );

function serverNow(){ return Date.now() + clockOffset; }

function whenUnlocked( fn ){
	if( unlocked ) fn(); else onUnlock.push( fn );
}

// la hora viene de la cabecera Date del servidor, para que cambiar el reloj del telefono no desbloquee el regalo;
// si la peticion falla (sin red, file://) se usa el reloj del dispositivo
function syncClock(){
	return fetch( location.href, { method: 'HEAD', cache: 'no-store' } )
		.then( function( r ){
			var t = Date.parse( r.headers.get( 'Date' ) );
			if( !isNaN( t ) ) clockOffset = t - Date.now();
		} )
		.catch( function(){} );
}

function unlock(){
	if( unlocked ) return;
	unlocked = true;
	clearInterval( lockTimer );
	lockEl.classList.add( 'hide' );
	setTimeout( function(){ lockEl.style.display = 'none'; }, 900 );
	onUnlock.splice( 0 ).forEach( function( fn ){ fn(); } );
}

function updateLock(){
	var diff = UNLOCK_AT.getTime() - serverNow();
	if( diff <= 0 ){ unlock(); return; }
	var s = Math.floor( diff / 1000 );
	lDays.textContent = pad( Math.floor( s / 86400 ) );
	lHours.textContent = pad( Math.floor( ( s % 86400 ) / 3600 ) );
	lMins.textContent = pad( Math.floor( ( s % 3600 ) / 60 ) );
	lSecs.textContent = pad( s % 60 );
}

if( LOCK_ENABLED && !devPassed() ){
	Promise.race( [ syncClock(), new Promise( function( r ){ setTimeout( r, 3000 ); } ) ] ).then( function(){
		updateLock();
		if( !unlocked ) lockTimer = setInterval( updateLock, 1000 );
	} );
} else {
	lockEl.style.display = 'none';
	unlocked = true;
}

var w = c.width = window.innerWidth,
		h = c.height = window.innerHeight,
		ctx = c.getContext( '2d' ),

		hw = w / 2,
		hh = h / 2,

		opts = {
			strings: [ 'Feliz', 'Cumpleaños', 'a la', 'Niña más', 'Maravillosa', 'y', 'Especial', 'de todo', 'el Mundo' ],
			charSize: 30, // overwritten by computeCanvasSizing() before letters are built
			charSpacing: 35,
			lineHeight: 40,

			cx: w / 2,
			cy: h / 2,

			fireworkPrevPoints: 10,
			fireworkBaseLineWidth: 5,
			fireworkAddedLineWidth: 8,
			fireworkSpawnTime: 200,
			fireworkBaseReachTime: 46,
			fireworkAddedReachTime: 44,
			fireworkCircleBaseSize: 20,
			fireworkCircleAddedSize: 10,
			fireworkCircleBaseTime: 30,
			fireworkCircleAddedTime: 30,
			fireworkCircleFadeBaseTime: 10,
			fireworkCircleFadeAddedTime: 5,
			fireworkBaseShards: 5,
			fireworkAddedShards: 5,
			fireworkShardPrevPoints: 3,
			fireworkShardBaseVel: 4,
			fireworkShardAddedVel: 2,
			fireworkShardBaseSize: 3,
			fireworkShardAddedSize: 3,
			gravity: .1,
			upFlow: -.06,
			letterContemplatingWaitTime: 360,
			balloonSpawnTime: 20,
			balloonBaseInflateTime: 10,
			balloonAddedInflateTime: 10,
			balloonBaseSize: 20,
			balloonAddedSize: 20,
			balloonBaseVel: .28,
			balloonAddedVel: .26,
			balloonBaseRadian: -( Math.PI / 2 - .5 ),
			balloonAddedRadian: -1,
		},
		calc = {
			totalWidth: opts.charSpacing * opts.strings.reduce( function( max, s ){ return Math.max( max, s.length ); }, 0 )
		},

		Tau = Math.PI * 2,
		TauQuarter = Tau / 4,

		letters = [],
		introDone = false;

ctx.font = opts.charSize + 'px Fredoka';

function Letter( char, x, y ){
	this.char = char;
	this.x = x;
	this.y = y;

	this.dx = -ctx.measureText( char ).width / 2;
	this.dy = +opts.charSize / 2;

	this.fireworkDy = this.y - hh;

	var hue = x / calc.totalWidth * 360;

	this.color = 'hsl(hue,80%,50%)'.replace( 'hue', hue );
	this.lightAlphaColor = 'hsla(hue,80%,light%,alp)'.replace( 'hue', hue );
	this.lightColor = 'hsl(hue,80%,light%)'.replace( 'hue', hue );
	this.alphaColor = 'hsla(hue,80%,50%,alp)'.replace( 'hue', hue );

	this.reset();
}
Letter.prototype.reset = function(){

	this.phase = 'firework';
	this.tick = 0;
	this.spawned = false;
	this.spawningTime = opts.fireworkSpawnTime * Math.random() |0;
	this.reachTime = opts.fireworkBaseReachTime + opts.fireworkAddedReachTime * Math.random() |0;
	this.lineWidth = opts.fireworkBaseLineWidth + opts.fireworkAddedLineWidth * Math.random();
	this.prevPoints = [ [ 0, hh, 0 ] ];
}
Letter.prototype.step = function(){

	if( this.phase === 'firework' ){

		if( !this.spawned ){

			++this.tick;
			if( this.tick >= this.spawningTime ){

				this.tick = 0;
				this.spawned = true;
			}

		} else {

			++this.tick;

			var linearProportion = this.tick / this.reachTime,
					armonicProportion = Math.sin( linearProportion * TauQuarter ),

					x = linearProportion * this.x,
					y = hh + armonicProportion * this.fireworkDy;

			if( this.prevPoints.length > opts.fireworkPrevPoints )
				this.prevPoints.shift();

			this.prevPoints.push( [ x, y, linearProportion * this.lineWidth ] );

			var lineWidthProportion = 1 / ( this.prevPoints.length - 1 );

			for( var i = 1; i < this.prevPoints.length; ++i ){

				var point = this.prevPoints[ i ],
						point2 = this.prevPoints[ i - 1 ];

				ctx.strokeStyle = this.alphaColor.replace( 'alp', i / this.prevPoints.length );
				ctx.lineWidth = point[ 2 ] * lineWidthProportion * i;
				ctx.shadowBlur = 14;
				ctx.shadowColor = this.color;
				ctx.beginPath();
				ctx.moveTo( point[ 0 ], point[ 1 ] );
				ctx.lineTo( point2[ 0 ], point2[ 1 ] );
				ctx.stroke();
				ctx.shadowBlur = 0;

			}

			if( this.tick >= this.reachTime ){

				this.phase = 'contemplate';

				this.circleFinalSize = opts.fireworkCircleBaseSize + opts.fireworkCircleAddedSize * Math.random();
				this.circleCompleteTime = opts.fireworkCircleBaseTime + opts.fireworkCircleAddedTime * Math.random() |0;
				this.circleCreating = true;
				this.circleFading = false;

				this.circleFadeTime = opts.fireworkCircleFadeBaseTime + opts.fireworkCircleFadeAddedTime * Math.random() |0;
				this.tick = 0;
				this.tick2 = 0;

				this.shards = [];

				var shardCount = opts.fireworkBaseShards + opts.fireworkAddedShards * Math.random() |0,
						angle = Tau / shardCount,
						cos = Math.cos( angle ),
						sin = Math.sin( angle ),

						x = 1,
						y = 0;

				for( var i = 0; i < shardCount; ++i ){
					var x1 = x;
					x = x * cos - y * sin;
					y = y * cos + x1 * sin;

					this.shards.push( new Shard( this.x, this.y, x, y, this.alphaColor ) );
				}
			}

		}
	} else if( this.phase === 'contemplate' ){

		++this.tick;

		if( this.circleCreating ){

			++this.tick2;
			var proportion = this.tick2 / this.circleCompleteTime,
					armonic = -Math.cos( proportion * Math.PI ) / 2 + .5;

			ctx.beginPath();
			ctx.fillStyle = this.lightAlphaColor.replace( 'light', 50 + 50 * proportion ).replace( 'alp', proportion );
			ctx.shadowBlur = 20;
			ctx.shadowColor = this.lightColor.replace( 'light', 70 );
			ctx.beginPath();
			ctx.arc( this.x, this.y, armonic * this.circleFinalSize, 0, Tau );
			ctx.fill();
			ctx.shadowBlur = 0;

			if( this.tick2 > this.circleCompleteTime ){
				this.tick2 = 0;
				this.circleCreating = false;
				this.circleFading = true;
			}
		} else if( this.circleFading ){

			ctx.fillStyle = this.lightColor.replace( 'light', 70 );
			ctx.shadowBlur = 10;
			ctx.shadowColor = this.color;
			ctx.fillText( this.char, this.x + this.dx, this.y + this.dy );
			ctx.shadowBlur = 0;

			++this.tick2;
			var proportion = this.tick2 / this.circleFadeTime,
					armonic = -Math.cos( proportion * Math.PI ) / 2 + .5;

			ctx.beginPath();
			ctx.fillStyle = this.lightAlphaColor.replace( 'light', 100 ).replace( 'alp', 1 - armonic );
			ctx.shadowBlur = 20;
			ctx.shadowColor = this.lightColor.replace( 'light', 70 );
			ctx.arc( this.x, this.y, this.circleFinalSize, 0, Tau );
			ctx.fill();
			ctx.shadowBlur = 0;

			if( this.tick2 >= this.circleFadeTime )
				this.circleFading = false;

		} else {

			ctx.fillStyle = this.lightColor.replace( 'light', 70 );
			ctx.shadowBlur = 10;
			ctx.shadowColor = this.color;
			ctx.fillText( this.char, this.x + this.dx, this.y + this.dy );
			ctx.shadowBlur = 0;
		}

		for( var i = 0; i < this.shards.length; ++i ){

			this.shards[ i ].step();

			if( !this.shards[ i ].alive ){
				this.shards.splice( i, 1 );
				--i;
			}
		}

		if( this.tick > opts.letterContemplatingWaitTime ){

			this.phase = 'balloon';

			this.tick = 0;
			this.spawning = true;
			this.spawnTime = opts.balloonSpawnTime * Math.random() |0;
			this.inflating = false;
			this.inflateTime = opts.balloonBaseInflateTime + opts.balloonAddedInflateTime * Math.random() |0;
			this.size = opts.balloonBaseSize + opts.balloonAddedSize * Math.random() |0;

			var rad = opts.balloonBaseRadian + opts.balloonAddedRadian * Math.random(),
					vel = opts.balloonBaseVel + opts.balloonAddedVel * Math.random();

			this.vx = Math.cos( rad ) * vel;
			this.vy = Math.sin( rad ) * vel;
		}
	} else if( this.phase === 'balloon' ){

		ctx.strokeStyle = this.lightColor.replace( 'light', 80 );

		if( this.spawning ){

			++this.tick;
			ctx.fillStyle = this.lightColor.replace( 'light', 70 );
			ctx.shadowBlur = 10;
			ctx.shadowColor = this.color;
			ctx.fillText( this.char, this.x + this.dx, this.y + this.dy );
			ctx.shadowBlur = 0;

			if( this.tick >= this.spawnTime ){
				this.tick = 0;
				this.spawning = false;
				this.inflating = true;
			}
		} else if( this.inflating ){

			++this.tick;

			var proportion = this.tick / this.inflateTime,
			    x = this.cx = this.x,
					y = this.cy = this.y - this.size * proportion;

			ctx.fillStyle = this.alphaColor.replace( 'alp', proportion );
			ctx.shadowBlur = 16;
			ctx.shadowColor = this.color;
			ctx.beginPath();
			generateBalloonPath( x, y, this.size * proportion );
			ctx.fill();
			ctx.shadowBlur = 0;

			ctx.beginPath();
			ctx.moveTo( x, y );
			ctx.lineTo( x, this.y );
			ctx.stroke();

			ctx.fillStyle = this.lightColor.replace( 'light', 70 );
			ctx.shadowBlur = 10;
			ctx.shadowColor = this.color;
			ctx.fillText( this.char, this.x + this.dx, this.y + this.dy );
			ctx.shadowBlur = 0;

			if( this.tick >= this.inflateTime ){
				this.tick = 0;
				this.inflating = false;
			}

		} else {

			this.cx += this.vx;
			this.cy += this.vy += opts.upFlow;

			ctx.fillStyle = this.color;
			ctx.shadowBlur = 16;
			ctx.shadowColor = this.color;
			ctx.beginPath();
			generateBalloonPath( this.cx, this.cy, this.size );
			ctx.fill();
			ctx.shadowBlur = 0;

			ctx.beginPath();
			ctx.moveTo( this.cx, this.cy );
			ctx.lineTo( this.cx, this.cy + this.size );
			ctx.stroke();

			ctx.fillStyle = this.lightColor.replace( 'light', 70 );
			ctx.shadowBlur = 10;
			ctx.shadowColor = this.color;
			ctx.fillText( this.char, this.cx + this.dx, this.cy + this.dy + this.size );
			ctx.shadowBlur = 0;

			// margen de +120 para que la letra "a" no desaparezca mientras todavía es visible
			if( this.cy + this.size + 120 < -hh || this.cx + 100 < -hw || this.cx - 100 > hw  )
				this.phase = 'done';

		}
	}
}
function Shard( x, y, vx, vy, color ){

	var vel = opts.fireworkShardBaseVel + opts.fireworkShardAddedVel * Math.random();

	this.vx = vx * vel;
	this.vy = vy * vel;

	this.x = x;
	this.y = y;

	this.prevPoints = [ [ x, y ] ];
	this.color = color;

	this.alive = true;

	this.size = opts.fireworkShardBaseSize + opts.fireworkShardAddedSize * Math.random();
}
Shard.prototype.step = function(){

	this.x += this.vx;
	this.y += this.vy += opts.gravity;

	if( this.prevPoints.length > opts.fireworkShardPrevPoints )
		this.prevPoints.shift();

	this.prevPoints.push( [ this.x, this.y ] );

	var lineWidthProportion = this.size / this.prevPoints.length;

	for( var k = 0; k < this.prevPoints.length - 1; ++k ){

		var point = this.prevPoints[ k ],
				point2 = this.prevPoints[ k + 1 ];

		ctx.strokeStyle = this.color.replace( 'alp', k / this.prevPoints.length );
		ctx.lineWidth = k * lineWidthProportion;
		ctx.beginPath();
		ctx.moveTo( point[ 0 ], point[ 1 ] );
		ctx.lineTo( point2[ 0 ], point2[ 1 ] );
		ctx.stroke();

	}

	if( this.prevPoints[ 0 ][ 1 ] > hh )
		this.alive = false;
}
function generateBalloonPath( x, y, size ){

	ctx.moveTo( x, y );
	ctx.bezierCurveTo( x - size / 2, y - size / 2,
									 	 x - size / 4, y - size,
									   x,            y - size );
	ctx.bezierCurveTo( x + size / 4, y - size,
									   x + size / 2, y - size / 2,
									   x,            y );
}

function anim(){
	// El frame loop siempre corre hasta que introDone es verdaderamente procesado.
	if( introDone ) return;
	window.requestAnimationFrame( anim );

	ctx.shadowBlur = 0;
	ctx.fillStyle = '#111';
	ctx.fillRect( 0, 0, w, h );

	ctx.translate( hw, hh );

	var done = true;
	for( var l = 0; l < letters.length; ++l ){
		letters[ l ].step();
		if( letters[ l ].phase !== 'done' )
			done = false;
	}

	ctx.translate( -hw, -hh );

	// Si han terminado, limpia el canvas por última vez sin dibujos remanentes e inicia la transición.
	if( done ){
		introDone = true;
		ctx.fillStyle = '#111';
		ctx.fillRect( 0, 0, w, h );
		finishIntro();
	}
}

/* Responsive sizing: fit the longest line (in characters) into ~82% of the
   viewport width, clamped so it never gets microscopic on phones nor
   oversized on large desktop monitors. Also caps the size so that ALL
   lines stacked vertically (opts.strings.length can be more than 2) still
   fit within the viewport height. */
function computeCanvasSizing(){

	var maxLen = 0;
	for( var i = 0; i < opts.strings.length; ++i )
		maxLen = Math.max( maxLen, opts.strings[ i ].length );

	var targetWidth = w * .82,
			spacing = targetWidth / maxLen;

	spacing = Math.max( 14, Math.min( 68, spacing ) );

	// lineHeight ends up being charSize * 1.5 = (spacing * .8) * 1.5 = spacing * 1.2,
	// so cap spacing so that strings.length lines stacked don't exceed ~75% of the viewport height.
	var maxSpacingForHeight = ( h * .75 ) / ( opts.strings.length * 1.2 );
	spacing = Math.min( spacing, Math.max( 14, maxSpacingForHeight ) );

	opts.charSpacing = spacing;
	opts.charSize = spacing * .8;
	opts.lineHeight = opts.charSize * 1.5;

	calc.totalWidth = opts.charSpacing * maxLen;

	ctx.font = opts.charSize + 'px Fredoka';
}

function buildLetters(){

	letters.length = 0;

	for( var i = 0; i < opts.strings.length; ++i ){
		for( var j = 0; j < opts.strings[ i ].length; ++j ){
			letters.push( new Letter( opts.strings[ i ][ j ],
															j * opts.charSpacing + opts.charSpacing / 2 - opts.strings[ i ].length * opts.charSpacing / 2,
															i * opts.lineHeight + opts.lineHeight / 2 - opts.strings.length * opts.lineHeight / 2 ) );
		}
	}
}

function startIntroAnimation(){
	computeCanvasSizing();
	buildLetters();
	anim();
}

// Fredoka se pide en el <head> vía Google Fonts, pero el canvas mide y
// dibuja texto de inmediato: si la fuente aún no cargó, mediría con la
// fuente de reemplazo del sistema y las letras quedarían mal centradas.
// Esperamos a que esté lista (con una salida de emergencia si el navegador
// no soporta la Font Loading API) antes de arrancar la animación.
function loadFontAndStart(){
	if( document.fonts && document.fonts.load ){
		Promise.all( [ document.fonts.load( '600 40px Fredoka' ), document.fonts.ready ] )
			.then( startIntroAnimation )
			.catch( startIntroAnimation );
	} else {
		startIntroAnimation();
	}
}

whenUnlocked( loadFontAndStart );

var initialWidth = window.innerWidth;

window.addEventListener( 'resize', function(){

	w = c.width = window.innerWidth;
	h = c.height = window.innerHeight;

	hw = w / 2;
	hh = h / 2;

	// only rebuild mid-animation if the intro hasn't finished yet, so a
	// resize/orientation change while the fireworks are running doesn't
	// leave stale letter positions from the old viewport size
	if( !introDone && Math.abs(window.innerWidth - initialWidth) > 10 ) {
		initialWidth = window.innerWidth;
		computeCanvasSizing();
		buildLetters();
	}
});

(function spawnStars(){
	var field = document.getElementById( 'starfield' ),
			count = 70;

	for( var i = 0; i < count; ++i ){
		var star = document.createElement( 'div' );
		star.className = 'star';

		var size = 1 + Math.random() * 2;
		star.style.width = size + 'px';
		star.style.height = size + 'px';
		star.style.left = Math.random() * 100 + '%';
		star.style.top = Math.random() * 100 + '%';
		star.style.setProperty( '--star-max', ( .4 + Math.random() * .6 ).toFixed(2) );
		star.style.animationDuration = ( 1.6 + Math.random() * 3.4 ) + 's';
		star.style.animationDelay = ( Math.random() * 4 ) + 's';

		field.appendChild( star );
	}
})();

var introScreenEl = document.getElementById( 'introScreen' );

function finishIntro(){
	if(introScreenEl) {
		introScreenEl.classList.add( 'hide' );
		setTimeout( function(){ introScreenEl.style.display = 'none'; }, 900 );
	}
	
	// FORZAR que el canvas también desaparezca para que no bloquee la vista
	c.style.transition = 'opacity 0.9s ease';
	c.style.opacity = '0';
	setTimeout( function(){ c.style.display = 'none'; }, 900 );
}

// el clic se escucha en window para que cualquier toque salte la intro
window.addEventListener( 'click', function(){
	if( unlocked && !introDone ){
		introDone = true;
		finishIntro();
	}
});

// safety net: whatever the per-letter randomness does, never hold the
// screen for more than ~16s (tuned generously for the slower pacing above)
whenUnlocked( function(){
	setTimeout( function(){
		if( !introDone ){
			introDone = true;
			finishIntro();
		}
	}, 16000 );
} );

const slides = document.querySelectorAll('.slide');
const total = slides.length;
const progressEl = document.getElementById('progress');
const stage = document.getElementById('stage');
const tapHint = document.getElementById('tapHint');
let current = 0;
let candlesBlown = false;
let finaleFired = false;

for(let i=0;i<total;i++){
  const dot = document.createElement('i');
  progressEl.appendChild(dot);
}
function updateProgress(){
  [...progressEl.children].forEach((d,i)=>{
    d.classList.toggle('active', i===current);
    d.classList.toggle('done', i<current);
  });
}

function goTo(index){
  if(index<0 || index>=total) return;
  slides[current].classList.remove('active');
  current = index;
  slides[current].classList.add('active');
  updateProgress();
  tapHint.style.display = (current===total-1 || (current===STAR_SLIDE && !constellationDone)) ? 'none' : 'flex';
  document.body.classList.toggle('cosmos', current===STAR_SLIDE);
  if(current >= STAR_SLIDE - 1) preloadPhotos();
  if(current===CAKE_SLIDE){ resetCandles(); }
  if(current===ID_SLIDE){
    setTimeout(()=>{ if(current===ID_SLIDE) sfx.seal(); }, 750);
  }
  if(current===total-1 && !finaleFired){ fireConfetti(); finaleFired = true; }
}

function next(){
  if(!unlocked) return;
  if(current===STAR_SLIDE && !constellationDone) return;
  if(current===CAKE_SLIDE && !candlesBlown){
    blowCandles();
    return;
  }
  if(current < total-1){ goTo(current+1); }
}

function resetCandles(){
  candlesBlown = false;
  document.querySelectorAll('[data-flame]').forEach(f=>f.classList.remove('out'));
  document.querySelectorAll('[data-puff]').forEach(p=>p.classList.remove('go'));
}

function blowCandles(){
  candlesBlown = true;
  const flames = document.querySelectorAll('[data-flame]');
  const puffs = document.querySelectorAll('[data-puff]');
  flames.forEach((f,i)=>{
    setTimeout(()=>{
      f.classList.add('out');
      puffs[i].classList.add('go');
    }, i*150);
  });
  setTimeout(()=>goTo(current+1), 750);
}

stage.addEventListener('click', (e)=>{
  spawnTapSparkle(e.clientX, e.clientY);
  if(current===STAR_SLIDE) sfx.tap();
  next();
});

document.addEventListener('keydown',(e)=>{
  if(!unlocked) return;
  if(idZoom.classList.contains('open')){
    if(e.key==='Escape' || e.key===' ' || e.key==='Enter') closeZoom();
    return;
  }
  if(starCard.classList.contains('open')){
    if(e.key==='Escape' || e.key===' ' || e.key==='Enter') closeStar();
    return;
  }
  if(e.key==='ArrowRight' || e.key===' ') next();
  if(e.key==='ArrowLeft') goTo(current-1);
});

document.getElementById('replayBtn').addEventListener('click',(e)=>{
  e.stopPropagation();
  finaleFired = false;
  document.getElementById('burst').innerHTML = '';
  resetConstellation();
  goTo(0);
});

const particleWrap = document.getElementById('particles');
const stickerEmojis = ['✨','🌸','💗','⭐','🎀','💫'];
function spawnParticle(){
  const p = document.createElement('div');
  p.className='particle';
  p.textContent = stickerEmojis[Math.floor(Math.random()*stickerEmojis.length)];
  p.style.left = Math.random()*100+'vw';
  p.style.fontSize = (12 + Math.random()*10)+'px';
  const dur = 9 + Math.random()*9;
  p.style.animationDuration = dur+'s';
  particleWrap.appendChild(p);
  setTimeout(()=>p.remove(), dur*1000);
}
setInterval(spawnParticle, 550);
for(let i=0;i<10;i++) setTimeout(spawnParticle, i*280);

const confettiEmojis = ['💗','🎀','✨','🌸','⭐','💕'];
function fireConfetti(){
  const burst = document.getElementById('burst');
  for(let i=0;i<45;i++){
    const c2 = document.createElement('div');
    c2.className='confetti';
    c2.textContent = confettiEmojis[Math.floor(Math.random()*confettiEmojis.length)];
    c2.style.left = Math.random()*100+'%';
    c2.style.fontSize = (12 + Math.random()*12)+'px';
    c2.style.animationDelay = (Math.random()*0.7)+'s';
    c2.style.animationDuration = (2.4 + Math.random()*1.2)+'s';
    burst.appendChild(c2);
    setTimeout(()=>c2.remove(), 4200);
  }
}

const sparkleEmojis = ['✨','💫','⭐','🎀'];
function spawnTapSparkle(x,y){
  for(let i=0;i<6;i++){
    const s = document.createElement('div');
    s.className='sparkle-burst';
    s.textContent = sparkleEmojis[Math.floor(Math.random()*sparkleEmojis.length)];
    s.style.left = x+'px';
    s.style.top = y+'px';
    const angle = (Math.PI*2*i)/6 + Math.random()*0.5;
    const dist = 40 + Math.random()*30;
    const tx = Math.cos(angle)*dist;
    const ty = Math.sin(angle)*dist;
    s.style.setProperty('--tx', `translate(${tx}px, ${ty}px)`);
    document.body.appendChild(s);
    setTimeout(()=>s.remove(), 750);
  }
}

const MET_AT = new Date( 2024, 10, 8, 0, 0, 0 ); // 8 nov 2024, 00:00 (el mes empieza en 0)
const cDays = document.getElementById('cDays');
const cHours = document.getElementById('cHours');
const cMins = document.getElementById('cMins');
const cSecs = document.getElementById('cSecs');

function pad(n){ return String(n).padStart(2, '0'); }

function updateCounter(){
  let diff = Date.now() - MET_AT.getTime();
  if(diff < 0) diff = 0;

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  cDays.textContent = pad(days);
  cHours.textContent = pad(hours);
  cMins.textContent = pad(mins);
  cSecs.textContent = pad(secs);
}

updateCounter();
setInterval(updateCounter, 1000);

const STAR_SLIDE = 2;
const ID_SLIDE = 3;
const CAKE_SLIDE = 4;
const FOTOS_DIR = 'fotos/';
const FOTO_EXT = '.jpg';

const sky = document.getElementById('sky');
const skyLines = document.getElementById('skyLines');
const skyCount = document.getElementById('skyCount');
const skyHint = document.getElementById('skyHint');
const skyFinal = document.getElementById('skyFinal');
const starCard = document.getElementById('starCard');
const starImg = document.getElementById('starImg');
const starIcon = document.getElementById('starIcon');
const starPhoto = document.getElementById('starPhoto');
const starText = document.getElementById('starText');
const starNum = document.getElementById('starNum');

const starReasons = [...document.querySelectorAll('#reasonsData .reason')].map(el=>{
  const ic = el.querySelector('.ic');
  const icon = ic ? ic.textContent : '';
  const text = el.textContent.replace(icon, '').replace(/\s+/g, ' ').trim();
  return { icon, text };
});
const starTotal = starReasons.length;
const stars = [];
const segs = [];
const photoRatio = [];
let preloading = false;

// el marco toma la proporcion real de cada foto (limitada para que una muy alargada no rompa el diseno)
function clampRatio(r){
  return Math.min(Math.max(r, 0.5), 1.9).toFixed(3);
}

// precarga las fotos una por una al acercarse a la constelacion, para conocer su proporcion antes de abrirlas
function preloadPhotos(){
  if(preloading) return;
  preloading = true;
  let i = 0;
  (function loadNext(){
    if(i >= starTotal) return;
    const k = i++;
    const img = new Image();
    img.onload = ()=>{ photoRatio[k] = img.naturalWidth / img.naturalHeight; loadNext(); };
    img.onerror = ()=>{ photoRatio[k] = null; loadNext(); };
    img.src = FOTOS_DIR + 'foto' + (k+1) + FOTO_EXT;
  })();
}
let litCount = 0;
let constellationDone = false;

// puntos equidistantes sobre la curva del corazon (no por angulo, que amontona las estrellas en la punta superior)
function heartPoints(n){
  const dense = [];
  const steps = 2000;
  for(let k=0;k<=steps;k++){
    const t = Math.PI + (k/steps)*Math.PI*2;
    dense.push([
      16*Math.pow(Math.sin(t),3),
      13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t)
    ]);
  }
  const lens = [0];
  for(let k=1;k<dense.length;k++){
    lens.push(lens[k-1] + Math.hypot(dense[k][0]-dense[k-1][0], dense[k][1]-dense[k-1][1]));
  }
  const total = lens[lens.length-1];
  const ys = dense.map(p=>p[1]);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const pts = [];
  let k = 0;
  for(let i=0;i<n;i++){
    const target = total*i/n;
    while(lens[k] < target) k++;
    pts.push({
      left: 8 + (dense[k][0] + 16) / 32 * 84,
      top: 8 + (maxY - dense[k][1]) / (maxY - minY) * 84
    });
  }
  return pts;
}

const heart = heartPoints(starTotal);

heart.forEach((p,i)=>{
  const q = heart[(i+1) % starTotal];
  const seg = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  seg.setAttribute('x1', p.left); seg.setAttribute('y1', p.top);
  seg.setAttribute('x2', q.left); seg.setAttribute('y2', q.top);
  skyLines.appendChild(seg);
  segs.push(seg);
});

heart.forEach((p,i)=>{
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'star-btn';
  b.setAttribute('aria-label', 'Razón ' + (i+1));
  b.style.left = p.left + '%';
  b.style.top = p.top + '%';
  b.style.setProperty('--d', (Math.random()*2.4).toFixed(2) + 's');
  b.addEventListener('click', (e)=>{
    e.stopPropagation();
    openStar(i);
  });
  sky.appendChild(b);
  stars.push(b);
});

function lightStar(i){
  if(stars[i].classList.contains('lit')) return;
  stars[i].classList.add('lit');
  litCount++;
  skyCount.textContent = litCount + ' de ' + starTotal;
  const prev = (i - 1 + starTotal) % starTotal;
  const next = (i + 1) % starTotal;
  if(stars[prev].classList.contains('lit')) segs[prev].classList.add('on');
  if(stars[next].classList.contains('lit')) segs[i].classList.add('on');
}

function openStar(i){
  lightStar(i);
  sfx.star(i);
  const r = starReasons[i];
  starIcon.textContent = r.icon;
  starText.textContent = r.text;
  starNum.textContent = litCount + ' de ' + starTotal + ' · toca para cerrar';

  starPhoto.classList.remove('ready', 'has-photo');
  starPhoto.style.setProperty('--ar', photoRatio[i] ? clampRatio(photoRatio[i]) : '1');

  const reveal = (withPhoto)=>{
    if(withPhoto){
      starPhoto.style.setProperty('--ar', clampRatio(starImg.naturalWidth / starImg.naturalHeight));
    } else {
      starPhoto.style.setProperty('--ar', '1');
    }
    void starPhoto.offsetWidth;
    starPhoto.classList.toggle('has-photo', withPhoto);
    starPhoto.classList.add('ready');
  };
  starImg.onload = ()=>reveal(true);
  starImg.onerror = ()=>reveal(false);
  starImg.removeAttribute('src');
  starImg.src = FOTOS_DIR + 'foto' + (i+1) + FOTO_EXT;
  if(starImg.complete){
    reveal(starImg.naturalWidth > 0);
  }

  starCard.classList.add('open');
}

function closeStar(){
  if(!starCard.classList.contains('open')) return;
  starCard.classList.remove('open');
  if(litCount === starTotal && !constellationDone){
    constellationDone = true;
    sky.classList.add('complete');
    skyFinal.classList.add('show');
    skyHint.style.display = 'none';
    tapHint.style.display = 'flex';
    sfx.finale();
  } else {
    sfx.close();
  }
}

starCard.addEventListener('click', closeStar);

function resetConstellation(){
  litCount = 0;
  constellationDone = false;
  skyCount.textContent = '0 de ' + starTotal;
  skyHint.style.display = '';
  skyFinal.classList.remove('show');
  sky.classList.remove('complete');
  stars.forEach(s=>s.classList.remove('lit'));
  segs.forEach(s=>s.classList.remove('on'));
}

// sonidos sintetizados con Web Audio (sin archivos de audio): campanitas de cristal en escala pentatonica con reverberacion
const sfx = (function(){
  let ctx = null, master = null, reverb = null, muted = false;
  const PENTA = [0, 2, 4, 7, 9];
  const BASE = 261.63;

  function hz(semitones){ return BASE * Math.pow(2, semitones / 12); }
  function degree(i){ return PENTA[i % 5] + 12 * Math.floor(i / 5); }

  function impulse(secs, decay){
    const len = Math.floor(ctx.sampleRate * secs);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for(let ch=0; ch<2; ch++){
      const data = buf.getChannelData(ch);
      for(let i=0; i<len; i++) data[i] = (Math.random()*2 - 1) * Math.pow(1 - i/len, decay);
    }
    return buf;
  }

  function ready(){
    if(muted) return false;
    if(!ctx){
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return false;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(comp);
      comp.connect(ctx.destination);
      reverb = ctx.createConvolver();
      reverb.buffer = impulse(2.6, 2.4);
      const wet = ctx.createGain();
      wet.gain.value = 0.5;
      reverb.connect(wet);
      wet.connect(master);
    }
    if(ctx.state === 'suspended') ctx.resume();
    return true;
  }

  // fundamental + parciales inarmonicos que decaen mas rapido: timbre de vidrio
  function note(freq, delay, gain, dur){
    const t0 = ctx.currentTime + 0.01 + delay;
    [[1, 1], [2.76, .32], [5.4, .1]].forEach(function(p){
      const ratio = p[0], g = p[1];
      const d = dur / (1 + (ratio - 1) * 0.6);
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq * ratio;
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.0001, t0);
      e.gain.linearRampToValueAtTime(gain * g, t0 + 0.006);
      e.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      const send = ctx.createGain();
      send.gain.value = 0.8;
      o.connect(e);
      e.connect(master);
      e.connect(send);
      send.connect(reverb);
      o.start(t0);
      o.stop(t0 + d + 0.05);
    });
  }

  return {
    star: function(i){
      if(!ready()) return;
      const s = degree(i);
      note(hz(s), 0, 0.2, 2.2);
      note(hz(s + 12), 0.09, 0.07, 1.4);
    },
    tap: function(){
      if(!ready()) return;
      const a = Math.floor(Math.random() * 5);
      note(hz(PENTA[a] + 24), 0, 0.07, 1.0);
      note(hz(PENTA[(a + 2) % 5] + 24), 0.06, 0.05, 0.9);
    },
    seal: function(){
      if(!ready()) return;
      note(hz(PENTA[0] + 12), 0, 0.14, 2.0);
      note(hz(PENTA[2] + 12), 0.08, 0.12, 2.0);
      note(hz(PENTA[4] + 24), 0.16, 0.1, 2.6);
    },
    close: function(){
      if(!ready()) return;
      note(hz(PENTA[2] + 12), 0, 0.06, 0.9);
    },
    finale: function(){
      if(!ready()) return;
      for(let k=0; k<12; k++) note(hz(degree(k)), k * 0.11, 0.12, 2.4);
      [12, 16, 19, 24, 26].forEach(function(s, k){ note(hz(s), 1.5 + k * 0.04, 0.1, 4); });
    },
    toggle: function(){
      muted = !muted;
      return muted;
    }
  };
})();

const soundBtn = document.getElementById('soundBtn');
soundBtn.addEventListener('click', ()=>{
  const m = sfx.toggle();
  soundBtn.classList.toggle('muted', m);
  soundBtn.setAttribute('aria-label', m ? 'Sonido desactivado' : 'Sonido activado');
});

const idTilt = document.getElementById('idTilt');
const idFlip = document.getElementById('idFlip');
const idZoom = document.getElementById('idZoom');
const idZoomImg = document.getElementById('idZoomImg');
const ID_FRONT = 'credencial.webp';
const ID_BACK = 'credencial-reverso.webp';
let idSide = 'front';
let idPressed = false;
let idMoved = false;
let idDownX = 0;
let idDownY = 0;

function tiltTo(x, y){
  idTilt.style.setProperty('--ry', ((x - .5) * 18).toFixed(1) + 'deg');
  idTilt.style.setProperty('--rx', ((.5 - y) * 14).toFixed(1) + 'deg');
  idTilt.style.setProperty('--gx', (x * 100).toFixed(0) + '%');
  idTilt.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
}
function tiltReset(){
  idTilt.style.setProperty('--rx', '0deg');
  idTilt.style.setProperty('--ry', '0deg');
  idTilt.style.setProperty('--gx', '50%');
  idTilt.style.setProperty('--gy', '30%');
}
function flipId(){
  idSide = idSide === 'front' ? 'back' : 'front';
  idFlip.classList.toggle('flipped', idSide === 'back');
  sfx.tap();
}

idTilt.addEventListener('pointerdown', (e)=>{
  idPressed = true;
  idMoved = false;
  idDownX = e.clientX;
  idDownY = e.clientY;
});
idTilt.addEventListener('pointermove', (e)=>{
  const r = idTilt.getBoundingClientRect();
  if(r.width && r.height) tiltTo((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  if(idPressed && Math.hypot(e.clientX - idDownX, e.clientY - idDownY) > 8) idMoved = true;
});
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev=>{
  idTilt.addEventListener(ev, ()=>{
    idPressed = false;
    if(ev !== 'pointerup') tiltReset();
  });
});
// un toque sobre la credencial la voltea; un arrastre solo la inclina; ninguno pasa a la siguiente diapositiva
idTilt.addEventListener('click', (e)=>{
  e.stopPropagation();
  if(!idMoved) flipId();
});

document.getElementById('idFlipBtn').addEventListener('click', (e)=>{
  e.stopPropagation();
  flipId();
});

function openZoom(){
  idZoomImg.src = idSide === 'front' ? ID_FRONT : ID_BACK;
  idZoom.classList.add('open');
}
function closeZoom(){
  idZoom.classList.remove('open');
}
document.getElementById('idZoomBtn').addEventListener('click', (e)=>{
  e.stopPropagation();
  openZoom();
});
idZoom.addEventListener('click', closeZoom);

document.getElementById('idSave').addEventListener('click', (e)=>e.stopPropagation());

document.getElementById('idPrint').addEventListener('click', (e)=>{
  e.stopPropagation();
  const front = document.getElementById('printFront');
  const back = document.getElementById('printBack');
  // las imagenes ya se mostraron en pantalla, asi que salen de la cache
  let fired = false;
  const go = ()=>{
    if(fired) return;
    if(!(front.complete && front.naturalWidth && back.complete && back.naturalWidth)) return;
    fired = true;
    setTimeout(()=>window.print(), 80);
  };
  front.onload = go;
  back.onload = go;
  if(!front.getAttribute('src')) front.src = ID_FRONT;
  if(!back.getAttribute('src')) back.src = ID_BACK;
  go();
});

function spawnSkyStars(field, count){
  const tints = ['#ffffff','#ffffff','#ffffff','#cfd8ff','#ffe9b0','#ffc2e0'];
  for(let i=0;i<count;i++){
    const s = document.createElement('div');
    s.className = 'star';
    const size = 1 + Math.random()*2.2;
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.left = Math.random()*100 + '%';
    s.style.top = Math.random()*100 + '%';
    s.style.background = tints[Math.floor(Math.random()*tints.length)];
    s.style.setProperty('--star-max', (.4 + Math.random()*.6).toFixed(2));
    s.style.animationDuration = (1.8 + Math.random()*3.6) + 's';
    s.style.animationDelay = (Math.random()*4) + 's';
    field.appendChild(s);
  }
}
spawnSkyStars(document.getElementById('cosmosStars'), 110);
spawnSkyStars(document.getElementById('lockStars'), 90);

updateProgress();
