
import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../../context/AppContext'
import { useParams } from 'react-router-dom'
import { assets } from '../../assets/assets'
import humanizeDuration from 'humanize-duration'
import YouTube from 'react-youtube'
import Footer from '../../components/student/Footer'
import Rating from '../../components/student/Rating'

const Player = () => {

  const { enrolledCourses, calculateChapterTime } = useContext(AppContext)
  const { courseId } = useParams()

  const [courseData, setCourseData] = useState(null)
  const [openSections, setOpenSections] = useState({})
  const [playerData, setPlayerData] = useState(null)

  useEffect(() => {
    const course = enrolledCourses.find(
      (course) => course._id === courseId
    )

    setCourseData(course || null)
  }, [enrolledCourses, courseId])

  const toggleSection = (index) => {
    setOpenSections((prev) => ({
      ...prev,
      [index]: !prev[index],
    }))
  }

  const getYoutubeVideoId = (url) => {
    if (!url) return ''

    try {
      const parsedUrl = new URL(url)

      if (parsedUrl.hostname.includes('youtu.be')) {
        return parsedUrl.pathname.slice(1)
      }

      if (parsedUrl.hostname.includes('youtube.com')) {
        return parsedUrl.searchParams.get('v') || ''
      }

      return url.split('/').pop()
    } catch {
      return url.split('/').pop()
    }
  }

  return (
    <>
      <div className='p-4 sm:p-10 md:px-36'>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-10'>

          {/* LEFT - COURSE STRUCTURE */}
          <div className='text-gray-800'>

            <h2 className='text-xl font-semibold'>
              Course Structure
            </h2>

            <div className='pt-5'>

              {courseData?.courseContent.map((chapter, index) => (

                <div
                  key={index}
                  className='border border-gray-300 bg-white mb-2 rounded'
                >

                  {/* Chapter Header */}
                  <div
                    className='flex items-center justify-between px-4 py-3 cursor-pointer select-none'
                    onClick={() => toggleSection(index)}
                  >

                    <div className='flex items-center gap-2'>

                      <img
                        src={assets.down_arrow_icon}
                        alt='arrow'
                        className={`w-4 transform transition-transform ${
                          openSections[index]
                            ? 'rotate-180'
                            : ''
                        }`}
                      />

                      <p className='font-medium text-sm md:text-base'>
                        {chapter.chapterTitle}
                      </p>

                    </div>

                    <p className='text-xs md:text-sm'>
                      {chapter.chapterContent.length} lectures -{' '}
                      {calculateChapterTime(chapter)}
                    </p>

                  </div>


                  {/* Lecture List */}
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      openSections[index]
                        ? 'max-h-[1000px]'
                        : 'max-h-0'
                    }`}
                  >

                    <ul className='md:pl-10 pl-4 pr-4 py-2 border-t border-gray-300'>

                      {chapter.chapterContent.map((lecture, i) => (

                        <li
                          key={i}
                          className='flex items-start gap-2 py-2'
                        >

                          <img
                            src={assets.play_icon}
                            alt='play'
                            className='w-4 h-4 mt-1'
                          />

                          <div className='flex items-center justify-between w-full gap-3'>

                            <p className='text-xs md:text-sm text-gray-800'>
                              {lecture.lectureTitle}
                            </p>

                            <div className='flex items-center gap-3 shrink-0'>

                              {lecture.lectureUrl && (
                                <button
                                  onClick={() =>
                                    setPlayerData({
                                      ...lecture,
                                      chapter: index + 1,
                                      lecture: i + 1,
                                    })
                                  }
                                  className='text-blue-500 text-xs md:text-sm cursor-pointer hover:underline'
                                >
                                  Watch
                                </button>
                              )}

                              <p className='text-xs md:text-sm text-gray-600'>
                                {humanizeDuration(
                                  lecture.lectureDuration * 60 * 1000,
                                  {
                                    units: ['h', 'm'],
                                  }
                                )}
                              </p>

                            </div>

                          </div>

                        </li>

                      ))}

                    </ul>

                  </div>

                </div>

              ))}

            </div>

            <div className='flex items-center gap-2 py-3 mt-10'>
              <h1 className='text-xl font-bold'>Rate this Course:</h1>
              <Rating initialRating={0}/>
            </div>

          </div>


          {/* RIGHT - VIDEO PLAYER */}
          <div className='md:mt-10'>

            {playerData ? (

              <div>

                <YouTube
                  videoId={getYoutubeVideoId(playerData.lectureUrl)}
                  iframeClassName='w-full aspect-video rounded-lg'
                  className='w-full'
                />

                <div className='flex justify-between items-center mt-3 gap-4'>

                  <p className='text-sm md:text-lg font-semibold text-gray-800'>
                    {playerData.chapter}.
                    {playerData.lecture}{' '}
                    {playerData.lectureTitle}
                  </p>

                  <button className='text-blue-600 text-sm md:text-base cursor-pointer whitespace-nowrap'>
                    Mark Complete
                  </button>

                </div>

              </div>

            ) : (

              <img
                src={courseData?.courseThumbnail || ''}
                alt='course thumbnail'
                className='w-full rounded-lg'
              />

            )}

          </div>

        </div>

      </div>

      <Footer />

    </>
  )
}

export default Player