if (!customElements.get('fabini-product-buy')) {
  customElements.define(
    'fabini-product-buy',
    class FabiniProductBuy extends HTMLElement {
      connectedCallback() {
        this.track = this.querySelector('[data-gallery-track]');
        this.slides = Array.from(this.querySelectorAll('[data-gallery-slide]'));
        this.previousButton = this.querySelector('[data-gallery-previous]');
        this.nextButton = this.querySelector('[data-gallery-next]');
        this.galleryCurrent = this.querySelector('[data-gallery-current]');
        this.optionButtons = Array.from(this.querySelectorAll('[data-option-index]'));
        this.variantInput = this.querySelector('[data-variant-id]');
        this.addButton = this.querySelector('[data-add-button]');
        this.addButtonText = this.querySelector('[data-add-button-text]');
        this.priceCurrent = this.querySelector('[data-price-current]');
        this.priceCompare = this.querySelector('[data-price-compare]');
        this.selectedColorLabel = this.querySelector('[data-selected-color]');
        this.crossSellButton = this.querySelector('[data-cross-sell-toggle]');
        this.crossSellButtonText = this.querySelector('[data-cross-sell-button-text]');
        this.crossSellCard = this.querySelector('[data-cross-sell-card]');
        this.crossSellSummary = this.querySelector('[data-cross-sell-summary]');
        this.mainProductForm = this.querySelector('[data-main-product-form] form');
        this.crossSellSelected = false;
        this.currentSlide = 0;
        this.variants = this.readVariants();
        this.selectedOptions = this.readSelectedOptions();

        this.previousButton?.addEventListener('click', () => {
          this.cancelAutoplay();
          this.showSlide(this.currentSlide - 1);
        });
        this.nextButton?.addEventListener('click', () => {
          this.cancelAutoplay();
          this.showSlide(this.currentSlide + 1);
        });

        this.optionButtons.forEach((button) => {
          button.addEventListener('click', () => this.selectOption(button));
        });

        this.crossSellButton?.addEventListener('click', () => this.toggleCrossSell());
        this.mainProductForm?.addEventListener('submit', (event) => this.handleBundleSubmit(event), true);

        this.querySelectorAll('[data-product-tab]').forEach((tab) => {
          tab.addEventListener('click', () => this.selectTab(tab));
        });

        ['pointerdown', 'touchstart', 'keydown'].forEach((eventName) => {
          this.querySelector('[data-gallery]')?.addEventListener(eventName, () => this.cancelAutoplay(), {
            once: true,
            passive: true,
          });
        });

        this.showSlide(0, false);
        this.syncOptionButtons();
        this.scheduleSingleAutoplay();
      }

      disconnectedCallback() {
        this.cancelAutoplay();
        this.pauseAllMedia();
      }

      readVariants() {
        const element = this.querySelector('[data-product-variants]');
        if (!element) return [];

        try {
          return JSON.parse(element.textContent);
        } catch (error) {
          console.error('Unable to parse product variants', error);
          return [];
        }
      }

      readSelectedOptions() {
        const selected = [];
        this.optionButtons
          .filter((button) => button.getAttribute('aria-pressed') === 'true')
          .forEach((button) => {
            selected[Number(button.dataset.optionIndex)] = button.dataset.optionValue;
          });
        return selected;
      }

      scheduleSingleAutoplay() {
        if (this.slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        this.autoplayTimer = window.setTimeout(() => this.showSlide(1), 3000);
      }

      cancelAutoplay() {
        if (!this.autoplayTimer) return;
        window.clearTimeout(this.autoplayTimer);
        this.autoplayTimer = null;
      }

      showSlide(index, animate = true) {
        if (!this.slides.length || !this.track) return;
        const normalizedIndex = (index + this.slides.length) % this.slides.length;
        this.currentSlide = normalizedIndex;
        this.track.style.transitionDuration = animate ? '' : '0ms';
        this.track.style.transform = `translateX(-${normalizedIndex * 100}%)`;
        this.slides.forEach((slide, slideIndex) => {
          const active = slideIndex === normalizedIndex;
          slide.toggleAttribute('inert', !active);
          slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        });
        if (this.galleryCurrent) this.galleryCurrent.textContent = String(normalizedIndex + 1);
        this.activateMedia(this.slides[normalizedIndex]);
      }

      activateMedia(activeSlide) {
        this.pauseAllMedia();
        const video = activeSlide?.querySelector('video');
        if (!video) return;
        video.muted = true;
        const playPromise = video.play();
        if (playPromise?.catch) playPromise.catch(() => {});
      }

      pauseAllMedia() {
        this.querySelectorAll('video').forEach((video) => video.pause());
      }

      selectOption(button) {
        if (button.disabled) return;
        const optionIndex = Number(button.dataset.optionIndex);
        this.selectedOptions[optionIndex] = button.dataset.optionValue;

        let variant = this.findExactVariant();
        if (!variant || !variant.available) {
          variant = this.variants.find(
            (candidate) => candidate.available && candidate.options[optionIndex] === button.dataset.optionValue
          );
          if (variant) this.selectedOptions = [...variant.options];
        }

        this.syncOptionButtons();
        this.updateVariant(variant || this.findExactVariant());
      }

      findExactVariant() {
        return this.variants.find((variant) =>
          variant.options.every((optionValue, index) => optionValue === this.selectedOptions[index])
        );
      }

      syncOptionButtons() {
        this.optionButtons.forEach((button) => {
          const optionIndex = Number(button.dataset.optionIndex);
          const selected = this.selectedOptions[optionIndex] === button.dataset.optionValue;
          button.setAttribute('aria-pressed', selected ? 'true' : 'false');

          const possible = this.variants.some((variant) => {
            if (!variant.available || variant.options[optionIndex] !== button.dataset.optionValue) return false;
            return variant.options.every(
              (value, index) => index === optionIndex || !this.selectedOptions[index] || value === this.selectedOptions[index]
            );
          });
          button.disabled = !possible;
        });

        const selectedColor = this.optionButtons.find(
          (button) => button.matches('[data-color-swatch]') && button.getAttribute('aria-pressed') === 'true'
        );
        if (selectedColor && this.selectedColorLabel) {
          this.selectedColorLabel.textContent = selectedColor.dataset.optionValue;
        }
      }

      updateVariant(variant) {
        if (!variant) {
          this.variantInput?.setAttribute('disabled', 'disabled');
          if (this.addButton) this.addButton.disabled = true;
          if (this.addButtonText) this.addButtonText.textContent = this.dataset.unavailableText;
          return;
        }

        if (this.variantInput) {
          this.variantInput.value = variant.id;
          this.variantInput.disabled = !variant.available;
        }

        if (this.addButton) this.addButton.disabled = !variant.available;
        if (this.addButtonText) {
          this.addButtonText.textContent = variant.available ? this.dataset.addToCartText : this.dataset.soldOutText;
        }

        this.updatePrice(variant);
        this.updateUrl(variant.id);
        this.showVariantMedia(variant.featured_media?.id);
      }

      updatePrice(variant) {
        const formatter = new Intl.NumberFormat('cs-CZ', {
          style: 'currency',
          currency: this.dataset.currency,
          maximumFractionDigits: 0,
        });

        if (this.priceCurrent) this.priceCurrent.textContent = formatter.format(variant.price / 100);
        if (this.priceCompare) {
          const hasDiscount = variant.compare_at_price && variant.compare_at_price > variant.price;
          this.priceCompare.hidden = !hasDiscount;
          this.priceCompare.textContent = hasDiscount ? formatter.format(variant.compare_at_price / 100) : '';
        }
      }

      updateUrl(variantId) {
        if (!variantId || !window.history.replaceState) return;
        const url = new URL(window.location.href);
        url.searchParams.set('variant', variantId);
        window.history.replaceState({}, '', url);
      }

      showVariantMedia(mediaId) {
        if (!mediaId) return;
        const index = this.slides.findIndex((slide) => Number(slide.dataset.mediaId) === Number(mediaId));
        if (index < 0) return;
        this.cancelAutoplay();
        this.showSlide(index);
      }

      toggleCrossSell() {
        if (!this.crossSellButton || this.crossSellButton.disabled) return;
        this.crossSellSelected = !this.crossSellSelected;
        this.crossSellButton.setAttribute('aria-pressed', this.crossSellSelected ? 'true' : 'false');
        this.crossSellCard?.classList.toggle('is-selected', this.crossSellSelected);
        if (this.crossSellButtonText) {
          this.crossSellButtonText.textContent = this.crossSellSelected ? 'Přidáno' : 'Přidat';
        }
        if (this.crossSellSummary) this.crossSellSummary.hidden = !this.crossSellSelected;
      }

      async handleBundleSubmit(event) {
        if (!this.crossSellSelected || !this.crossSellButton || !this.mainProductForm) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        const mainVariantId = Number(this.variantInput?.value);
        const crossSellVariantId = Number(this.crossSellButton.dataset.crossSellVariantId);
        if (!mainVariantId || !crossSellVariantId || this.addButton?.disabled) return;

        const cart = document.querySelector('cart-notification') || document.querySelector('cart-drawer');
        const spinner = this.addButton?.querySelector('.loading__spinner');
        const errorWrapper = this.querySelector('.fabini-buy__error');
        const errorMessage = errorWrapper?.querySelector('.product-form__error-message');

        this.addButton?.setAttribute('aria-disabled', 'true');
        this.addButton?.classList.add('loading');
        spinner?.classList.remove('hidden');
        errorWrapper?.setAttribute('hidden', '');

        const payload = {
          items: [
            { id: mainVariantId, quantity: 1 },
            { id: crossSellVariantId, quantity: 1 },
          ],
        };

        if (cart) {
          payload.sections = cart
            .getSectionsToRender()
            .map((section) => section.id)
            .join(',');
          payload.sections_url = window.location.pathname;
          cart.setActiveElement(document.activeElement);
        }

        try {
          const response = await fetch(window.routes?.cart_add_url || '/cart/add.js', {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
            },
            body: JSON.stringify(payload),
          });
          const cartData = await response.json();

          if (!response.ok || cartData.status) {
            throw new Error(cartData.description || cartData.message || 'Produkty se nepodařilo přidat do košíku.');
          }

          if (!cart) {
            window.location.href = window.routes?.cart_url || '/cart';
            return;
          }

          if (cart.matches('cart-notification') || !cartData.sections) {
            window.location.href = window.routes?.cart_url || '/cart';
            return;
          }

          if (typeof publish === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
            await publish(PUB_SUB_EVENTS.cartUpdate, {
              source: 'fabini-product-buy',
              productVariantId: mainVariantId,
              cartData,
            });
          }

          cart.renderContents(cartData);
          cart.classList.remove('is-empty');
        } catch (error) {
          if (errorMessage) errorMessage.textContent = error.message;
          errorWrapper?.removeAttribute('hidden');
          console.error(error);
        } finally {
          this.addButton?.classList.remove('loading');
          this.addButton?.removeAttribute('aria-disabled');
          spinner?.classList.add('hidden');
        }
      }

      selectTab(tab) {
        const targetId = tab.getAttribute('aria-controls');
        this.querySelectorAll('[data-product-tab]').forEach((candidate) => {
          const selected = candidate === tab;
          candidate.setAttribute('aria-selected', selected ? 'true' : 'false');
          candidate.tabIndex = selected ? 0 : -1;
        });
        this.querySelectorAll('[data-product-tab-panel]').forEach((panel) => {
          panel.hidden = panel.id !== targetId;
        });
      }
    }
  );
}

// Shopify CLI sync
