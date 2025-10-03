import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

interface VideoFile {
  id: number;
  quality: string;
  file_type: string;
  width: number;
  height: number;
  link: string;
}

interface Video {
  id: number;
  url: string;
  image: string;
  duration: number;
  user: {
    name: string;
  };
  video_files: VideoFile[];
}

interface PexelsResponse {
  page: number;
  per_page: number;
  total_results: number;
  videos: Video[];
}

@Injectable({
  providedIn: 'root'
})
export class PexelsService {

  private API_URL = 'https://api.pexels.com/videos/search';
  private API_KEY = 'NUaklYKPkedNvLm8L0THu3DBYIqxU9WxW48mkttcGsb8HRGzYuuKIWap';  // replace with your real API key

  constructor(private http: HttpClient) { }

  // searchVideos(query: string, perPage: number = 10): Observable<PexelsResponse> {
  //   const headers = new HttpHeaders({
  //     Authorization: this.API_KEY
  //   });

  //   const params = {
  //     query,
  //     per_page: perPage.toString()
  //   };

  //   return this.http.get<PexelsResponse>(this.API_URL, { headers, params });
  // }

//   searchVideos(query: string, perPage: number = 10): Observable<any> {
//   const headers = new HttpHeaders({
//     Authorization: this.API_KEY
//   });

//   return this.http.get('https://api.pexels.com/videos/search', {
//     headers,
//     params: {
//       query,
//       per_page: perPage,
//       orientation: 'portrait' // ensure vertical videos
//     }
//   });
// }
// searchVideos(): Observable<any> {
//   return this.http.get<{ videosUrls: { Videourl: string }[] }>(
//     'https://nodeappjs.appsqueezechatbot.site/get-url'
//   );
// }

searchVideos(): Observable<any> {
    return this.http.get<{ success: boolean; count: number; videos: any[] }>(
      'https://wpqualityapi.appsqueeze.com/api/mp4'
    );
  }

}
