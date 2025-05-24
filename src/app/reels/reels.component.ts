import {
  Component,
  ElementRef,
  OnInit,
  ViewChildren,
  QueryList,
  AfterViewInit,
  OnDestroy,
} from '@angular/core';
import { PexelsService } from '../pexels.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reels',
  templateUrl: './reels.component.html',
  styleUrls: ['./reels.component.css'],
  standalone: true,
  imports: [CommonModule],
})
export class ReelsComponent implements OnInit, AfterViewInit, OnDestroy {
  reels: any[] = [];
  currentIndex = 0;

  allVideos: any[] = []; // store all fetched videos here
batchSize = 5;


  @ViewChildren('reelContainer') reelContainers!: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('videoPlayer') videoPlayers!: QueryList<ElementRef<HTMLVideoElement>>;
  private observer!: IntersectionObserver;

  private touchStartY = 0;
  private touchEndY = 0;
  private swipeThreshold = 50;

  private mouseStartY = 0;
  private isMouseDown = false;

  private wrapper: HTMLElement | null = null;

  constructor(private pexelsService: PexelsService) {}

  ngOnInit(): void {
    this.loadReels();
  }

  ngAfterViewInit(): void {
    this.setupIntersectionObserver();
    this.observeVideos();

    this.videoPlayers.changes.subscribe(() => {
      this.observeVideos();
    });

    this.wrapper = document.querySelector('.wrapper');
    if (this.wrapper) {
      // Touch events
      this.wrapper.addEventListener('touchstart', this.handleTouchStart);
      this.wrapper.addEventListener('touchend', this.handleTouchEnd);

      // Mouse events
      this.wrapper.addEventListener('mousedown', this.handleMouseDown);
      this.wrapper.addEventListener('mouseup', this.handleMouseUp);

      this.wrapper.addEventListener('wheel', this.handleWheel, { passive: false });
    }
  }

  private lastScrollTime = 0;

private handleWheel = (event: WheelEvent) => {
  const now = Date.now();

  // Throttle to prevent fast scrolling
  if (now - this.lastScrollTime < 800) return;

  this.lastScrollTime = now;

  event.preventDefault(); // Prevent default scrolling

  if (event.deltaY > 0) {
    this.nextReel();
  } else if (event.deltaY < 0) {
    this.prevReel();
  }
};

  ngOnDestroy(): void {
    this.observer.disconnect();

    if (this.wrapper) {
      this.wrapper.removeEventListener('touchstart', this.handleTouchStart);
      this.wrapper.removeEventListener('touchend', this.handleTouchEnd);
      this.wrapper.removeEventListener('mousedown', this.handleMouseDown);
      this.wrapper.removeEventListener('mouseup', this.handleMouseUp);
      this.wrapper.removeEventListener('wheel', this.handleWheel);
    }
  }

  private handleTouchStart = (event: TouchEvent) => {
    this.touchStartY = event.changedTouches[0].clientY;
  };

  private handleTouchEnd = (event: TouchEvent) => {
    this.touchEndY = event.changedTouches[0].clientY;
    const deltaY = this.touchEndY - this.touchStartY;

    if (Math.abs(deltaY) > this.swipeThreshold) {
      deltaY < 0 ? this.nextReel() : this.prevReel();
    }
  };

  private handleMouseDown = (event: MouseEvent) => {
    this.mouseStartY = event.clientY;
    this.isMouseDown = true;
  };

  private handleMouseUp = (event: MouseEvent) => {
    if (!this.isMouseDown) return;
    const mouseEndY = event.clientY;
    const deltaY = mouseEndY - this.mouseStartY;

    if (Math.abs(deltaY) > this.swipeThreshold) {
      deltaY < 0 ? this.nextReel() : this.prevReel();
    }

    this.isMouseDown = false;
  };

// loadReels(): void {
//   this.pexelsService.searchVideos('abstract').subscribe((res) => {
//     const videos = res.videos
//       .filter((v: any) => v.height > v.width)
//       .map((v: any) => ({
//         videoUrl: this.getVideoUrl(v),
//         userAvatar:
//           v.user?.image || 'https://ui-avatars.com/api/?name=User&background=random',
//         username: v.user?.name || 'Unknown',
//         isVerified: false,
//         description: v.url,
//         musicTitle: 'Unknown Track',
//         likes: Math.floor(Math.random() * 1000),
//         comments: Math.floor(Math.random() * 500),
//       }));

//     this.allVideos = videos;
//     this.reels = this.allVideos.slice(0, this.batchSize);
//   });
// }
loadReels(): void {
  this.pexelsService.searchVideos().subscribe((res) => {
    const videos = res.videos.map((v: any) => ({
      videoUrl: v.path,
      userAvatar: 'https://ui-avatars.com/api/?name=User&background=random',
      username: 'WPQuality',
      isVerified: false,
      description: v.name,
      musicTitle: 'Default Track',
      likes: Math.floor(Math.random() * 1000),
      comments: Math.floor(Math.random() * 500),
    }));

    this.allVideos = videos;
    this.reels = this.allVideos.slice(0, this.batchSize);
  });
}

  // getVideoUrl(video: any): string {
  //   const mp4Files = video.video_files.filter(
  //     (file: any) => file.file_type === 'video/mp4'
  //   );
  //   if (mp4Files.length === 0) return '';
  //   mp4Files.sort((a: any, b: any) => b.height - a.height);
  //   return mp4Files[0].link;
  // }

  setupIntersectionObserver(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) {
            if (video.paused) {
              video.muted = true;
              video.play().catch((err) => console.warn('Autoplay blocked:', err));
            }
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.7 }
    );
  }

  observeVideos(): void {
    this.videoPlayers.forEach((el) => {
      this.observer.observe(el.nativeElement);
    });
  }

nextReel(): void {
  if (this.currentIndex < this.reels.length - 1) {
    this.currentIndex++;
    this.scrollToCurrentReel();

    // If user reached the last currently loaded video and more videos remain
    if (
      this.currentIndex === this.reels.length - 1 &&
      this.reels.length < this.allVideos.length
    ) {
      this.loadNextBatch();
    }
  }
}
prevReel(): void {
  if (this.currentIndex > 0) {
    this.currentIndex--;
    this.scrollToCurrentReel();
  }
}


loadNextBatch(): void {
  const nextBatchEnd = this.reels.length + this.batchSize;
  this.reels = this.allVideos.slice(0, nextBatchEnd);
}


  // nextReel(): void {
  //   if (this.currentIndex < this.reels.length - 1) {
  //     this.currentIndex++;
  //     this.scrollToCurrentReel();
  //   }
  // }

  // prevReel(): void {
  //   if (this.currentIndex > 0) {
  //     this.currentIndex--;
  //     this.scrollToCurrentReel();
  //   }
  // }

  scrollToCurrentReel(): void {
  const container = this.reelContainers.get(this.currentIndex);
  const video = this.videoPlayers.get(this.currentIndex);

  if (container) {
    container.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (video) {
    const el = video.nativeElement;
    el.muted = true;
    el.play().catch(err => console.warn('Autoplay failed:', err));
  }
}
togglePlayPause(index: number): void {
  this.videoPlayers.forEach((vp, i) => {
    const video = vp.nativeElement;
    if (i === index) {
      if (video.paused) {
        video.play().catch(err => console.warn('Play error:', err));
      } else {
        video.pause();
      }
    } else {
      video.pause(); // pause others
    }
  });
}

}
