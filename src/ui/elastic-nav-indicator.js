/*!
 * Elastic Nav Indicator by Stealthis (2026), MIT License.
 * https://github.com/Foodhy/stealthis/tree/888a6b05bab131597e0b2a50b278f0141ad2402c/packages/content/resources/elastic-nav-indicator
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

// Position and width use the same spring from the upstream pill variant.
class Spring {
  value = 0;
  target = 0;
  velocity = 0;

  snap() {
    this.value = this.target;
    this.velocity = 0;
  }

  step(dt) {
    const force = -220 * (this.value - this.target) - 18 * this.velocity;
    this.velocity += force * dt;
    this.value += this.velocity * dt;
  }

  get settled() {
    return Math.abs(this.value - this.target) < 0.15 && Math.abs(this.velocity) < 3;
  }
}

function createElasticNavIndicator(thumb) {
  const view = thumb.ownerDocument.defaultView;
  const reduceMotion = view.matchMedia?.('(prefers-reduced-motion: reduce)');
  const left = new Spring();
  const width = new Spring();
  let lastTime = 0;
  let frame = null;

  function paint() {
    const scaleX = 1 + Math.min(0.55, Math.abs(left.velocity) * 0.00035);
    const scaleY = 1 / (1 + (scaleX - 1) * 0.65);
    thumb.style.width = `${width.value}px`;
    thumb.style.transform = `translateX(${left.value}px) scale(${scaleX}, ${scaleY})`;
  }

  function snap() {
    if (frame !== null) view.cancelAnimationFrame(frame);
    frame = null;
    left.snap();
    width.snap();
    paint();
  }

  function tick(time) {
    const dt = Math.min(0.05, (time - lastTime) / 1000) || 0.016;
    lastTime = time;
    const step = dt / 4;
    for (let i = 0; i < 4; i++) {
      left.step(step);
      width.step(step);
    }
    if (reduceMotion?.matches || (left.settled && width.settled)) {
      snap();
      return;
    }
    paint();
    frame = view.requestAnimationFrame(tick);
  }

  return function moveTo(nextLeft, nextWidth, animate) {
    if (animate && nextLeft === left.target && nextWidth === width.target) return;
    left.target = nextLeft;
    width.target = nextWidth;
    if (!animate || reduceMotion?.matches || !view.requestAnimationFrame) {
      snap();
    } else if (frame === null) {
      lastTime = view.performance.now();
      frame = view.requestAnimationFrame(tick);
    }
  };
}

module.exports = { createElasticNavIndicator };
